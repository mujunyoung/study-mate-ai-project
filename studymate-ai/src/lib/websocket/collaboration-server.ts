import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';

// Types for collaboration
export interface CollaborationUser {
  id: string;
  name: string;
  color: string;
  cursor?: {
    x: number;
    y: number;
    selection?: {
      start: number;
      end: number;
    };
  };
}

export interface DocumentChange {
  userId: string;
  timestamp: number;
  operation: 'insert' | 'delete' | 'replace';
  position: number;
  content?: string;
  length?: number;
  version: number;
}

export interface CollaborationRoom {
  id: string;
  documentId: string;
  users: Map<string, CollaborationUser>;
  document: {
    content: string;
    version: number;
    lastModified: Date;
  };
  changeHistory: DocumentChange[];
}

class CollaborationServer {
  private io: SocketIOServer;
  private rooms: Map<string, CollaborationRoom> = new Map();
  private userSockets: Map<string, Socket> = new Map();
  
  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        methods: ['GET', 'POST']
      }
    });
    
    this.setupSocketHandlers();
  }

  private setupSocketHandlers() {
    this.io.on('connection', (socket: Socket) => {
      console.log('New client connected:', socket.id);
      
      // Handle user joining a room
      socket.on('join-room', (data: {
        roomId: string;
        userId: string;
        userName: string;
        documentId: string;
      }) => {
        this.handleJoinRoom(socket, data);
      });
      
      // Handle document changes
      socket.on('document-change', (data: {
        roomId: string;
        change: Omit<DocumentChange, 'timestamp'>
      }) => {
        this.handleDocumentChange(socket, data);
      });
      
      // Handle cursor updates
      socket.on('cursor-update', (data: {
        roomId: string;
        userId: string;
        cursor: CollaborationUser['cursor'];
      }) => {
        this.handleCursorUpdate(socket, data);
      });
      
      // Handle user leaving
      socket.on('leave-room', (data: { roomId: string; userId: string }) => {
        this.handleLeaveRoom(socket, data);
      });
      
      // Handle disconnect
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }
  
  private handleJoinRoom(socket: Socket, data: {
    roomId: string;
    userId: string;
    userName: string;
    documentId: string;
  }) {
    const { roomId, userId, userName, documentId } = data;
    
    // Create room if it doesn't exist
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, {
        id: roomId,
        documentId,
        users: new Map(),
        document: {
          content: '',
          version: 0,
          lastModified: new Date()
        },
        changeHistory: []
      });
    }
    
    const room = this.rooms.get(roomId)!;
    
    // Add user to room
    const userColor = this.generateUserColor(room.users.size);
    const user: CollaborationUser = {
      id: userId,
      name: userName,
      color: userColor
    };
    
    room.users.set(userId, user);
    this.userSockets.set(userId, socket);
    
    // Join socket room
    socket.join(roomId);
    
    // Send current document state to new user
    socket.emit('room-joined', {
      room: {
        id: room.id,
        documentId: room.documentId,
        document: room.document,
        users: Array.from(room.users.values())
      }
    });
    
    // Notify other users
    socket.to(roomId).emit('user-joined', { user });
  }
  
  private handleDocumentChange(socket: Socket, data: {
    roomId: string;
    change: Omit<DocumentChange, 'timestamp'>
  }) {
    const { roomId, change } = data;
    const room = this.rooms.get(roomId);
    
    if (!room) return;
    
    // Create complete change object
    const completeChange: DocumentChange = {
      ...change,
      timestamp: Date.now()
    };
    
    // Apply change to document (simple implementation)
    const newContent = this.applyChange(room.document.content, completeChange);
    
    // Update room document
    room.document = {
      content: newContent,
      version: room.document.version + 1,
      lastModified: new Date()
    };
    
    // Add to history
    room.changeHistory.push(completeChange);
    
    // Keep only last 100 changes
    if (room.changeHistory.length > 100) {
      room.changeHistory = room.changeHistory.slice(-100);
    }
    
    // Broadcast change to all users in room except sender
    socket.to(roomId).emit('document-changed', {
      change: completeChange,
      document: room.document
    });
    
    // Send acknowledgment to sender
    socket.emit('change-acknowledged', {
      version: room.document.version
    });
  }
  
  private handleCursorUpdate(socket: Socket, data: {
    roomId: string;
    userId: string;
    cursor: CollaborationUser['cursor'];
  }) {
    const { roomId, userId, cursor } = data;
    const room = this.rooms.get(roomId);
    
    if (!room) return;
    
    const user = room.users.get(userId);
    if (user) {
      user.cursor = cursor;
      
      // Broadcast cursor update to other users
      socket.to(roomId).emit('cursor-updated', {
        userId,
        cursor
      });
    }
  }
  
  private handleLeaveRoom(socket: Socket, data: {
    roomId: string;
    userId: string;
  }) {
    const { roomId, userId } = data;
    const room = this.rooms.get(roomId);
    
    if (!room) return;
    
    // Remove user from room
    room.users.delete(userId);
    this.userSockets.delete(userId);
    
    // Leave socket room
    socket.leave(roomId);
    
    // Notify other users
    socket.to(roomId).emit('user-left', { userId });
    
    // Delete room if empty
    if (room.users.size === 0) {
      this.rooms.delete(roomId);
    }
  }
  
  private handleDisconnect(socket: Socket) {
    // Find and remove user from all rooms
    for (const [roomId, room] of this.rooms) {
      for (const [userId, user] of room.users) {
        const userSocket = this.userSockets.get(userId);
        if (userSocket === socket) {
          this.handleLeaveRoom(socket, { roomId, userId });
          break;
        }
      }
    }
  }
  
  private applyChange(content: string, change: DocumentChange): string {
    switch (change.operation) {
      case 'insert':
        return content.slice(0, change.position) + 
               (change.content || '') + 
               content.slice(change.position);
               
      case 'delete':
        return content.slice(0, change.position) + 
               content.slice(change.position + (change.length || 0));
               
      case 'replace':
        return content.slice(0, change.position) + 
               (change.content || '') + 
               content.slice(change.position + (change.length || 0));
               
      default:
        return content;
    }
  }
  
  private generateUserColor(index: number): string {
    const colors = [
      '#FF6B6B', // Red
      '#4ECDC4', // Teal
      '#45B7D1', // Blue
      '#96CEB4', // Green
      '#FECA57', // Yellow
      '#B983FF', // Purple
      '#FD79A8', // Pink
      '#A29BFE'  // Lavender
    ];
    return colors[index % colors.length];
  }
  
  // Public methods for external use
  public getRoomInfo(roomId: string): CollaborationRoom | undefined {
    return this.rooms.get(roomId);
  }
  
  public getAllRooms(): string[] {
    return Array.from(this.rooms.keys());
  }
  
  public broadcastToRoom(roomId: string, event: string, data: any) {
    this.io.to(roomId).emit(event, data);
  }
}

export default CollaborationServer;