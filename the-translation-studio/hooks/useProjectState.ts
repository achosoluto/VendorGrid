import { useState, useCallback } from 'react';
import { projectPersistenceService } from '../services/projectPersistenceService';
import type { Project, Chapter } from '../types';

interface UseProjectStateReturn {
  // Project state
  currentProject: Project | null;
  lastSavedAt: number | null;

  // Loading states
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  
  // Project CRUD operations
  loadProject: (projectId: string) => Promise<Project | null>;
  saveProject: (project?: Project) => Promise<void>;
  createProject: (fileName: string, targetLanguage: string, chapters: Chapter[]) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  listSavedProjects: () => Promise<Project[]>;
  updateProject: (updates: Partial<Project>) => void;
  
  // Utility
  hasSavedProjects: () => Promise<boolean>;
  getMostRecentProject: () => Promise<Project | null>;
  clearError: () => void;
}

export const useProjectState = (): UseProjectStateReturn => {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loadProject = useCallback(async (projectId: string): Promise<Project | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const project = await projectPersistenceService.getProject(projectId);
      if (project) {
        setCurrentProject(project);
        setLastSavedAt(project.updatedAt);
      }
      return project;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load project';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveProject = useCallback(async (projectToSave?: Project): Promise<void> => {
    const project = projectToSave || currentProject;
    if (!project) return;
    
    setIsSaving(true);
    setError(null);
    try {
      await projectPersistenceService.saveProject(project);
      setLastSavedAt(Date.now());
      if (!projectToSave) {
        setCurrentProject({ ...project, updatedAt: Date.now() });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save project';
      setError(message);
    } finally {
      setIsSaving(false);
    }
  }, [currentProject]);

  const createProject = useCallback(async (
    fileName: string,
    targetLanguage: string,
    chapters: Chapter[]
  ): Promise<Project> => {
    setIsLoading(true);
    setError(null);
    try {
      const project = await projectPersistenceService.createProject(
        fileName,
        targetLanguage,
        chapters
      );
      setCurrentProject(project);
      setLastSavedAt(Date.now());
      return project;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create project';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteProject = useCallback(async (projectId: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await projectPersistenceService.deleteProject(projectId);
      if (currentProject?.id === projectId) {
        setCurrentProject(null);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete project';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [currentProject]);

  const listSavedProjects = useCallback(async (): Promise<Project[]> => {
    setIsLoading(true);
    setError(null);
    try {
      return await projectPersistenceService.listProjects();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to list projects';
      setError(message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProject = useCallback((updates: Partial<Project>) => {
    setCurrentProject(prev => {
      if (!prev) return null;
      return { ...prev, ...updates };
    });
  }, []);

  const hasSavedProjects = useCallback(async (): Promise<boolean> => {
    try {
      return await projectPersistenceService.hasSavedProjects();
    } catch {
      return false;
    }
  }, []);

  const getMostRecentProject = useCallback(async (): Promise<Project | null> => {
    try {
      return await projectPersistenceService.getMostRecentProject();
    } catch {
      return null;
    }
  }, []);

  return {
    currentProject,
    lastSavedAt,
    isLoading,
    isSaving,
    error,
    loadProject,
    saveProject,
    createProject,
    deleteProject,
    listSavedProjects,
    updateProject,
    hasSavedProjects,
    getMostRecentProject,
    clearError,
  };
};

export default useProjectState;
