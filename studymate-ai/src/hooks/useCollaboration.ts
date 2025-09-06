import { useState, useEffect, useCallback, useRef } from 'react';
import io, { Socket } from 'socket.io-client';
import { CollaborationUser, DocumentChange } from '@/lib/websocket/collaboration-server';

interface UseCollaborationOptions {
  roomId: string;
  userId: string;
  userName: string;
  documentId: string;
  onDocumentChange?: (content: string, version: number) => void;
  onUserJoin?: (user: CollaborationUser) => void;
  onUserLeave?: (userId: string) => void;
  serverUrl?: string;
}

interface CollaborationState {
  connected: boolean;
  users: CollaborationUser[];
  document: {
    content: string;
    version: number;
  };
  cursors: Map<string, CollaborationUser['cursor']>;
}

export function useCollaboration(options: UseCollaborationOptions) {
  const {
    roomId,
    userId,
    userName,
    documentId,
    onDocumentChange,
    onUserJoin,
    onUserLeave,
    serverUrl = process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'http://localhost:3001'
  } = options;

  const [state, setState] = useState<CollaborationState>({
    connected: false,
    users: [],
    document: {
      content: '',
      version: 0
    },
    cursors: new Map()
  });

  const socketRef = useRef<Socket | null>(null);
  const localVersionRef = useRef(0);

  // Initialize socket connection
  useEffect(() => {
    const socket = io(serverUrl, {
      transports: ['websocket', 'polling']
    });

    socketRef.current = socket;

    // Connection handlers
    socket.on('connect', () => {
      console.log('Connected to collaboration server');
      setState(prev => ({ ...prev, connected: true }));
      
      // Join room
      socket.emit('join-room', {
        roomId,
        userId,
        userName,
        documentId
      });
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from collaboration server');
      setState(prev => ({ ...prev, connected: false }));
    });

    // Room joined handler
    socket.on('room-joined', (data: {
      room: {
        id: string;
        documentId: string;
        document: {
          content: string;
          version: number;
        };
        users: CollaborationUser[];
      };
    }) => {
      setState(prev => ({
        ...prev,
        users: data.room.users,
        document: data.room.document
      }));
      localVersionRef.current = data.room.document.version;
      
      if (onDocumentChange) {
        onDocumentChange(data.room.document.content, data.room.document.version);
      }
    });

    // User joined handler
    socket.on('user-joined', (data: { user: CollaborationUser }) => {
      setState(prev => ({
        ...prev,
        users: [...prev.users, data.user]
      }));
      
      if (onUserJoin) {
        onUserJoin(data.user);
      }
    });

    // User left handler
    socket.on('user-left', (data: { userId: string }) => {
      setState(prev => ({
        ...prev,
        users: prev.users.filter(u => u.id !== data.userId),
        cursors: new Map(Array.from(prev.cursors).filter(([id]) => id !== data.userId))
      }));
      
      if (onUserLeave) {
        onUserLeave(data.userId);
      }
    });

    // Document changed handler
    socket.on('document-changed', (data: {
      change: DocumentChange;
      document: {
        content: string;
        version: number;
      };
    }) => {
      setState(prev => ({
        ...prev,
        document: data.document
      }));
      localVersionRef.current = data.document.version;
      
      if (onDocumentChange) {
        onDocumentChange(data.document.content, data.document.version);
      }
    });

    // Change acknowledged handler
    socket.on('change-acknowledged', (data: { version: number }) => {
      localVersionRef.current = data.version;
    });

    // Cursor updated handler
    socket.on('cursor-updated', (data: {
      userId: string;
      cursor: CollaborationUser['cursor'];
    }) => {
      setState(prev => ({
        ...prev,
        cursors: new Map(prev.cursors).set(data.userId, data.cursor)
      }));
    });

    // Cleanup
    return () => {
      socket.emit('leave-room', { roomId, userId });
      socket.disconnect();
    };
  }, [roomId, userId, userName, documentId, serverUrl, onDocumentChange, onUserJoin, onUserLeave]);

  // Send document change
  const sendChange = useCallback((change: Omit<DocumentChange, 'timestamp' | 'userId'>) => {
    if (!socketRef.current || !state.connected) return;

    socketRef.current.emit('document-change', {
      roomId,
      change: {
        ...change,
        userId,
        version: localVersionRef.current
      }
    });
  }, [roomId, userId, state.connected]);

  // Update cursor position
  const updateCursor = useCallback((cursor: CollaborationUser['cursor']) => {
    if (!socketRef.current || !state.connected) return;

    socketRef.current.emit('cursor-update', {
      roomId,
      userId,
      cursor
    });
  }, [roomId, userId, state.connected]);

  // Helper functions for document operations
  const insertText = useCallback((position: number, text: string) => {
    sendChange({
      operation: 'insert',
      position,
      content: text,
      version: localVersionRef.current
    });
  }, [sendChange]);

  const deleteText = useCallback((position: number, length: number) => {
    sendChange({
      operation: 'delete',
      position,
      length,
      version: localVersionRef.current
    });
  }, [sendChange]);

  const replaceText = useCallback((position: number, length: number, text: string) => {
    sendChange({
      operation: 'replace',
      position,
      length,
      content: text,
      version: localVersionRef.current
    });
  }, [sendChange]);

  return {
    // State
    connected: state.connected,
    users: state.users,
    document: state.document,
    cursors: state.cursors,
    
    // Actions
    sendChange,
    updateCursor,
    insertText,
    deleteText,
    replaceText,
    
    // Utilities
    isCollaborating: state.users.length > 1,
    otherUsers: state.users.filter(u => u.id !== userId),
    myUser: state.users.find(u => u.id === userId)
  };
}