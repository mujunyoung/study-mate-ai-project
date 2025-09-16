import { useState, useCallback, useRef, useEffect } from 'react';
import { debounce } from 'lodash';

interface UseRealtimeEditOptions {
  onSave?: (content: string, metadata?: any) => Promise<void>;
  onConflict?: (localContent: string, remoteContent: string) => string;
  autoSaveInterval?: number; // in milliseconds
  debounceDelay?: number; // in milliseconds
}

interface EditHistory {
  content: string;
  timestamp: number;
  action: 'edit' | 'save' | 'conflict-resolved';
}

export function useRealtimeEdit(
  initialContent: string = '',
  options: UseRealtimeEditOptions = {}
) {
  const {
    onSave,
    onConflict,
    autoSaveInterval = 30000, // 30 seconds
    debounceDelay = 500
  } = options;

  const [content, setContent] = useState(initialContent);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [history, setHistory] = useState<EditHistory[]>([]);
  const [conflictDetected, setConflictDetected] = useState(false);
  
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const autoSaveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedContentRef = useRef(initialContent);
  const versionRef = useRef(0);

  // Create debounced save function
  const debouncedSave = useRef(
    debounce(async (contentToSave: string) => {
      if (!onSave || contentToSave === lastSavedContentRef.current) {
        return;
      }

      setIsSaving(true);
      setSaveError(null);

      try {
        await onSave(contentToSave, {
          version: versionRef.current,
          timestamp: Date.now()
        });
        
        lastSavedContentRef.current = contentToSave;
        versionRef.current++;
        setLastSaved(new Date());
        setIsDirty(false);
        
        // Add to history
        setHistory(prev => [...prev, {
          content: contentToSave,
          timestamp: Date.now(),
          action: 'save'
        }]);
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : 'Save failed');
        console.error('Save error:', error);
      } finally {
        setIsSaving(false);
      }
    }, debounceDelay)
  ).current;

  // Handle content changes
  const handleChange = useCallback((newContent: string) => {
    setContent(newContent);
    setIsDirty(true);
    
    // Add to history
    setHistory(prev => {
      const newHistory = [...prev, {
        content: newContent,
        timestamp: Date.now(),
        action: 'edit' as const
      }];
      // Keep only last 50 history items
      return newHistory.slice(-50);
    });
    
    // Trigger debounced save
    debouncedSave(newContent);
  }, [debouncedSave]);

  // Manual save
  const save = useCallback(async () => {
    if (!onSave) return;
    
    debouncedSave.cancel();
    await debouncedSave(content);
  }, [content, debouncedSave, onSave]);

  // Handle conflicts
  const resolveConflict = useCallback((resolution: 'local' | 'remote' | 'merge', remoteContent?: string) => {
    if (!remoteContent && resolution !== 'local') {
      console.error('Remote content required for conflict resolution');
      return;
    }

    let resolvedContent = content;
    
    switch (resolution) {
      case 'local':
        // Keep local version
        resolvedContent = content;
        break;
      case 'remote':
        // Use remote version
        resolvedContent = remoteContent!;
        break;
      case 'merge':
        // Merge both versions (custom logic or use onConflict callback)
        if (onConflict) {
          resolvedContent = onConflict(content, remoteContent!);
        } else {
          // Default merge strategy: append remote changes
          resolvedContent = `${content}\n\n--- Remote Changes ---\n${remoteContent}`;
        }
        break;
    }
    
    setContent(resolvedContent);
    setConflictDetected(false);
    
    // Add to history
    setHistory(prev => [...prev, {
      content: resolvedContent,
      timestamp: Date.now(),
      action: 'conflict-resolved'
    }]);
    
    // Save resolved content
    debouncedSave(resolvedContent);
  }, [content, onConflict, debouncedSave]);

  // Undo/Redo functionality
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const undo = useCallback(() => {
    if (history.length === 0 || historyIndex <= 0) return;
    
    const targetIndex = historyIndex === -1 ? history.length - 2 : historyIndex - 1;
    const previousState = history[targetIndex];
    
    if (previousState) {
      setContent(previousState.content);
      setHistoryIndex(targetIndex);
      setIsDirty(true);
    }
  }, [history, historyIndex]);
  
  const redo = useCallback(() => {
    if (historyIndex === -1 || historyIndex >= history.length - 1) return;
    
    const nextState = history[historyIndex + 1];
    if (nextState) {
      setContent(nextState.content);
      setHistoryIndex(historyIndex + 1);
      setIsDirty(true);
    }
  }, [history, historyIndex]);

  // Auto-save setup
  useEffect(() => {
    if (!onSave || !autoSaveInterval) return;
    
    autoSaveIntervalRef.current = setInterval(() => {
      if (isDirty) {
        save();
      }
    }, autoSaveInterval);
    
    return () => {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current);
      }
    };
  }, [isDirty, save, onSave, autoSaveInterval]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      debouncedSave.cancel();
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current);
      }
    };
  }, [debouncedSave]);

  // Update content when initial content changes
  useEffect(() => {
    setContent(initialContent);
    lastSavedContentRef.current = initialContent;
  }, [initialContent]);

  // Check for external changes (conflict detection)
  const checkForConflicts = useCallback(async (externalContent: string) => {
    if (externalContent !== lastSavedContentRef.current && isDirty) {
      setConflictDetected(true);
      return true;
    }
    return false;
  }, [isDirty]);

  return {
    // State
    content,
    isDirty,
    isSaving,
    lastSaved,
    saveError,
    conflictDetected,
    history,
    
    // Actions
    handleChange,
    save,
    resolveConflict,
    undo,
    redo,
    checkForConflicts,
    
    // Utilities
    canUndo: history.length > 0 && (historyIndex === -1 ? history.length > 1 : historyIndex > 0),
    canRedo: historyIndex !== -1 && historyIndex < history.length - 1,
    version: versionRef.current
  };
}