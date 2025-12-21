'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, Trash2, X, FolderOpen, Map, Database, Eye, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useProjects, useProjectActions } from '@/hooks/use-database';
import { useDataStore } from '@/lib/store';
import type { Project } from '@/lib/store';

interface ProjectsManagerModalProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onProjectSelect?: (project: Project) => void;
}

interface FormData {
  name: string;
  description: string;
}

export function ProjectsManagerModal({
  trigger,
  open: controlledOpen,
  onOpenChange: onControlledOpenChange,
  onProjectSelect,
}: ProjectsManagerModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { data: projects, isLoading } = useProjects();
  const { create, update, remove } = useProjectActions();
  const { selectedProject, setSelectedProject } = useDataStore();
  const router = useRouter();

  // Contrôle du modal
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setIsOpen = onControlledOpenChange || setInternalOpen;

  const resetForm = () => {
    setFormData({ name: '', description: '' });
    setEditingId(null);
    setSubmitError(null);
    setSubmitSuccess(false);
    setShowForm(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    setIsOpen(newOpen);
    if (!newOpen) {
      resetForm();
    }
  };

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    if (onProjectSelect) {
      onProjectSelect(project);
    }
    handleOpenChange(false);
    router.push('/view');
  };

  const handleEditProject = (project: Project) => {
    setEditingId(project.id);
    setFormData({
      name: project.name,
      description: project.description || '',
    });
    setSubmitError(null);
    setSubmitSuccess(false);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      if (!formData.name.trim()) {
        throw new Error('Le nom du projet est requis');
      }

      if (editingId) {
        // Mettre à jour un projet existant
        await update(editingId, {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
        });
      } else {
        // Créer un nouveau projet
        await create({
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          rawDatasetIds: [],
          layerIds: [],
          viewDefinitionIds: [],
        });
      }

      setSubmitSuccess(true);
      setTimeout(() => {
        resetForm();
      }, 500);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
      return;
    }

    try {
      setIsSubmitting(true);
      await remove(projectId);
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 2000);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="gap-2">
            <FolderOpen className="h-4 w-4" />
            Gérer les projets
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[85vh] p-0 gap-0">
        {/* Header sobre */}
        <div className="px-6 py-5 border-b bg-white">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-semibold text-gray-900">
                  Gestionnaire de projets
                </DialogTitle>
                <DialogDescription className="text-gray-500 mt-1">
                  Créez et organisez vos projets géospatiaux
                </DialogDescription>
              </div>
              {!showForm && (
                <Button onClick={() => setShowForm(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Nouveau projet
                </Button>
              )}
            </div>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(85vh-180px)]">
          {/* Formulaire conditionnel */}
          {showForm && (
            <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  {editingId ? 'Modifier le projet' : 'Nouveau projet'}
                </h3>
                <Button variant="ghost" size="sm" onClick={resetForm} disabled={isSubmitting}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="project-name" className="text-sm font-medium">
                      Nom du projet <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="project-name"
                      placeholder="Ex: Analyse urbaine 2024"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={isSubmitting}
                      className="bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="project-description" className="text-sm font-medium">
                      Description
                    </Label>
                    <Input
                      id="project-description"
                      placeholder="Description du projet (optionnel)"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      disabled={isSubmitting}
                      className="bg-white"
                    />
                  </div>
                </div>

                {submitError && (
                  <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded-md">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {submitSuccess && (
                  <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 p-3 rounded-md">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                    <span>{editingId ? 'Projet mis à jour' : 'Projet créé'}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Button
                    type="submit"
                    disabled={isSubmitting || !formData.name.trim()}
                    className="flex-1"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {editingId ? 'Mise à jour...' : 'Création...'}
                      </>
                    ) : (
                      <>{editingId ? 'Mettre à jour' : 'Créer'}</>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    disabled={isSubmitting}
                  >
                    Annuler
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Liste des projets */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">
                {projects?.length || 0} projet{(projects?.length || 0) > 1 ? 's' : ''}
              </h3>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                <Loader2 className="h-6 w-6 mb-3 animate-spin text-gray-400" />
                <p className="text-sm">Chargement...</p>
              </div>
            ) : projects && projects.length > 0 ? (
              <ScrollArea className="h-80 pr-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className={`group relative rounded-lg border transition-all ${
                        selectedProject?.id === project.id
                          ? 'bg-gray-50 border-gray-300 shadow-sm'
                          : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
                      }`}
                    >
                      {selectedProject?.id === project.id && (
                        <div className="absolute top-3 right-3">
                          <div className="bg-gray-900 text-white text-xs font-medium px-2 py-1 rounded">
                            Actif
                          </div>
                        </div>
                      )}

                      <div
                        className="p-4 cursor-pointer"
                        onClick={() => handleSelectProject(project)}
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <div className="p-2 rounded-md bg-gray-100">
                            <FolderOpen className="h-4 w-4 text-gray-600" />
                          </div>
                          <div className="flex-1 min-w-0 pr-16">
                            <h4 className="font-medium text-sm text-gray-900 truncate mb-1">
                              {project.name}
                            </h4>
                            {project.description && (
                              <p className="text-sm text-gray-500 line-clamp-2">
                                {project.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Database className="h-3 w-3" />
                            <span>{project.rawDatasetIds?.length || 0}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Map className="h-3 w-3" />
                            <span>{project.layerIds?.length || 0}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            <span>{project.viewDefinitionIds?.length || 0}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 px-4 pb-3 pt-0 border-t border-gray-100">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditProject(project);
                          }}
                          disabled={isSubmitting}
                          className="flex-1 text-xs h-8"
                        >
                          <Edit2 className="h-3 w-3 mr-1.5" />
                          Modifier
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteProject(project.id);
                          }}
                          disabled={isSubmitting}
                          className="flex-1 text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3 mr-1.5" />
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                <div className="p-3 bg-gray-100 rounded-lg mb-3">
                  <FolderOpen className="h-6 w-6 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-700 mb-1">Aucun projet</p>
                <p className="text-xs text-gray-500">Créez votre premier projet</p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 bg-gray-50 border-t">
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
