'use client';

import { useState } from 'react';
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

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
    setEditingId(project.id);
    setFormData({
      name: project.name,
      description: project.description || '',
    });
    setSubmitError(null);
    setSubmitSuccess(false);
    setShowForm(true);
    if (onProjectSelect) {
      onProjectSelect(project);
    }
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
          mapDefinitionIds: [],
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
        {/* Header avec gradient */}
        <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-6 rounded-t-lg">
          <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
          <DialogHeader className="relative">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-white">
                  Gestionnaire de projets
                </DialogTitle>
                <DialogDescription className="text-blue-100 mt-1">
                  Créez et organisez vos projets géospatiaux en toute simplicité
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(85vh-180px)]">
          {/* Formulaire avec design moderne */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                <Plus className="h-4 w-4 text-white" />
              </div>
              {editingId ? 'Modifier le projet' : 'Nouveau projet'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name" className="text-sm font-medium flex items-center gap-2">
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
                <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitSuccess && (
                <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 p-3 rounded-lg">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span>{editingId ? 'Projet mis à jour avec succès !' : 'Projet créé avec succès !'}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={isSubmitting || !formData.name.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {editingId ? 'Mise à jour...' : 'Création...'}
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      {editingId ? 'Mettre à jour le projet' : 'Créer le projet'}
                    </>
                  )}
                </Button>
                {editingId && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={resetForm} 
                    disabled={isSubmitting}
                    className="px-6"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Annuler
                  </Button>
                )}
              </div>
            </form>
          </div>

          {/* Liste des projets avec design amélioré */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FolderOpen className="h-5 w-5 text-blue-600" />
                Mes projets
                <span className="text-sm font-normal text-gray-500">
                  ({projects?.length || 0})
                </span>
              </h3>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-gray-50 rounded-xl border-2 border-dashed">
                <Loader2 className="h-8 w-8 mb-3 animate-spin text-blue-600" />
                <p className="text-sm">Chargement des projets...</p>
              </div>
            ) : projects && projects.length > 0 ? (
              <ScrollArea className="h-80 pr-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className={`group relative overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                        selectedProject?.id === project.id
                          ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-400 shadow-lg shadow-blue-100'
                          : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
                      }`}
                    >
                      {/* Badge projet actif */}
                      {selectedProject?.id === project.id && (
                        <div className="absolute top-0 right-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-bl-lg">
                          <CheckCircle2 className="h-3 w-3 inline mr-1" />
                          Actif
                        </div>
                      )}

                      <div
                        className="p-5 cursor-pointer"
                        onClick={() => handleEditProject(project)}
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`p-2 rounded-lg ${
                            selectedProject?.id === project.id
                              ? 'bg-blue-100'
                              : 'bg-gray-100 group-hover:bg-gray-200'
                          }`}>
                            <FolderOpen className={`h-5 w-5 ${
                              selectedProject?.id === project.id
                                ? 'text-blue-600'
                                : 'text-gray-600'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={`font-semibold text-base mb-1 truncate ${
                              selectedProject?.id === project.id
                                ? 'text-blue-900'
                                : 'text-gray-900'
                            }`}>
                              {project.name}
                            </h4>
                            {project.description && (
                              <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                                {project.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Statistiques avec icônes */}
                        <div className="flex gap-4 text-xs">
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Database className="h-3.5 w-3.5" />
                            <span className="font-medium">{project.rawDatasetIds?.length || 0}</span>
                            <span className="text-gray-400">datasets</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Map className="h-3.5 w-3.5" />
                            <span className="font-medium">{project.mapDefinitionIds?.length || 0}</span>
                            <span className="text-gray-400">maps</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Eye className="h-3.5 w-3.5" />
                            <span className="font-medium">{project.viewDefinitionIds?.length || 0}</span>
                            <span className="text-gray-400">views</span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 p-3 pt-0">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditProject(project);
                          }}
                          disabled={isSubmitting}
                          className="flex-1 hover:bg-blue-100 hover:text-blue-700"
                        >
                          <Edit2 className="h-3.5 w-3.5 mr-1.5" />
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
                          className="flex-1 hover:bg-red-100 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-gray-50 rounded-xl border-2 border-dashed">
                <div className="p-4 bg-gray-100 rounded-full mb-4">
                  <FolderOpen className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-base font-medium text-gray-700 mb-1">Aucun projet</p>
                <p className="text-sm text-gray-500">Créez votre premier projet pour commencer</p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 bg-gray-50 border-t rounded-b-lg">
          <Button 
            variant="outline" 
            onClick={() => handleOpenChange(false)}
            className="px-6"
          >
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
