'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Plus,
  Pencil,
  Trash2,
  Link as LinkIcon,
  Upload,
  Copy,
  Check,
  Settings,
  AppWindow,
  Eye,
  X,
  ExternalLink,
  Package,
  Globe,
  Github,
  Shield,
  Palette,
  Star,
  TestTube,
  Image as ImageIcon,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Types
interface AppEntry {
  id: string;
  name: string;
  bundleIdentifier: string;
  developerName: string;
  subtitle: string;
  description: string;
  version: string;
  buildVersion: string;
  size: number;
  iconUrl: string;
  iconFileName: string;
  screenshotUrls: string;
  screenshotFileNames: string;
  ipaFileName: string;
  ipaFileSize: number;
  sourceUrl: string;
  githubUrl: string;
  tintColor: string;
  featured: boolean;
  beta: boolean;
  category: string;
  permissions: string;
  createdAt: string;
  updatedAt: string;
}

interface SourceConfig {
  id: string;
  name: string;
  identifier: string;
  subtitle: string;
  description: string;
  website: string;
  iconUrl: string;
  tintColor: string;
  featuredAppId: string | null;
}

const defaultAppForm = {
  name: '',
  bundleIdentifier: '',
  developerName: '',
  subtitle: '',
  description: '',
  version: '1.0.0',
  buildVersion: '1',
  size: 0,
  iconUrl: '',
  iconFileName: '',
  screenshotUrls: [] as string[],
  screenshotFileNames: [] as string[],
  ipaFileName: '',
  ipaFileSize: 0,
  sourceUrl: '',
  githubUrl: '',
  tintColor: '#007AFF',
  featured: false,
  beta: false,
  category: '',
  permissions: [] as string[],
};

export default function Home() {
  const { toast } = useToast();
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [sourceConfig, setSourceConfig] = useState<SourceConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('apps');
  const [appDialogOpen, setAppDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<AppEntry | null>(null);
  const [deletingApp, setDeletingApp] = useState<AppEntry | null>(null);
  const [appForm, setAppForm] = useState({ ...defaultAppForm });
  const [configForm, setConfigForm] = useState({
    name: '',
    identifier: '',
    subtitle: '',
    description: '',
    website: '',
    iconUrl: '',
    tintColor: '#007AFF',
    customBaseURL: '',
  });
  const [configSaving, setConfigSaving] = useState(false);
  const [appSaving, setAppSaving] = useState(false);
  const [iconUploading, setIconUploading] = useState(false);
  const [ipaUploading, setIpaUploading] = useState(false);
  const [screenshotUploading, setScreenshotUploading] = useState(false);
  const [sourceUrlCopied, setSourceUrlCopied] = useState(false);
  const [viewJsonOpen, setViewJsonOpen] = useState(false);
  const [sourceJson, setSourceJson] = useState('');
  const [previewSourceUrl, setPreviewSourceUrl] = useState('');
  const [newScreenshotUrl, setNewScreenshotUrl] = useState('');
  const [newPermission, setNewPermission] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [appsRes, configRes] = await Promise.all([
        fetch('/api/apps'),
        fetch('/api/source-config'),
      ]);
      const appsData = await appsRes.json();
      const configData = await configRes.json();
      setApps(appsData);
      setSourceConfig(configData);
      setConfigForm({
        name: configData.name || '',
        identifier: configData.identifier || '',
        subtitle: configData.subtitle || '',
        description: configData.description || '',
        website: configData.website || '',
        iconUrl: configData.iconUrl || '',
        tintColor: configData.tintColor || '#007AFF',
        customBaseURL: configData.customBaseURL || '',
      });

      // Build the source URL: prefer custom base URL, otherwise use current origin
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const base = configData.customBaseURL
        ? configData.customBaseURL.replace(/\/+$/, '')
        : origin;
      setPreviewSourceUrl(base ? `${base}/api/source.json` : '');
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaveConfig = async () => {
    setConfigSaving(true);
    try {
      const res = await fetch('/api/source-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configForm),
      });
      const data = await res.json();
      if (res.ok) {
        setSourceConfig(data);
        toast({ title: 'Source settings saved' });
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Failed to save source settings', variant: 'destructive' });
    } finally {
      setConfigSaving(false);
    }
  };

  const openNewAppDialog = () => {
    setEditingApp(null);
    setAppForm({ ...defaultAppForm });
    setAppDialogOpen(true);
  };

  const openEditAppDialog = (app: AppEntry) => {
    setEditingApp(app);
    setAppForm({
      name: app.name,
      bundleIdentifier: app.bundleIdentifier,
      developerName: app.developerName,
      subtitle: app.subtitle,
      description: app.description,
      version: app.version,
      buildVersion: app.buildVersion,
      size: app.size,
      iconUrl: app.iconUrl,
      iconFileName: app.iconFileName,
      screenshotUrls: JSON.parse(app.screenshotUrls || '[]'),
      screenshotFileNames: JSON.parse(app.screenshotFileNames || '[]'),
      ipaFileName: app.ipaFileName,
      ipaFileSize: app.ipaFileSize,
      sourceUrl: app.sourceUrl,
      githubUrl: app.githubUrl,
      tintColor: app.tintColor,
      featured: app.featured,
      beta: app.beta,
      category: app.category,
      permissions: JSON.parse(app.permissions || '[]'),
    });
    setAppDialogOpen(true);
  };

  const handleSaveApp = async () => {
    if (!appForm.name || !appForm.bundleIdentifier) {
      toast({ title: 'Name and Bundle Identifier are required', variant: 'destructive' });
      return;
    }

    setAppSaving(true);
    try {
      const url = editingApp ? `/api/apps/${editingApp.id}` : '/api/apps';
      const method = editingApp ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appForm),
      });
      const data = await res.json();

      if (res.ok) {
        toast({
          title: editingApp ? 'App updated' : 'App added',
          description: `${appForm.name} has been ${editingApp ? 'updated' : 'added'} successfully.`,
        });
        setAppDialogOpen(false);
        fetchData();
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Failed to save app', variant: 'destructive' });
    } finally {
      setAppSaving(false);
    }
  };

  const handleDeleteApp = async () => {
    if (!deletingApp) return;
    try {
      const res = await fetch(`/api/apps/${deletingApp.id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'App deleted', description: `${deletingApp.name} has been removed.` });
        setDeleteDialogOpen(false);
        setDeletingApp(null);
        fetchData();
      } else {
        const data = await res.json();
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Failed to delete app', variant: 'destructive' });
    }
  };

  const handleUploadIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIconUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload/icon', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        setAppForm((prev) => ({ ...prev, iconFileName: data.fileName, iconUrl: '' }));
        toast({ title: 'Icon uploaded' });
      } else {
        toast({ title: 'Upload failed', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Upload failed', variant: 'destructive' });
    } finally {
      setIconUploading(false);
    }
  };

  const handleUploadIpa = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIpaUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload/ipa', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        setAppForm((prev) => ({ ...prev, ipaFileName: data.fileName, ipaFileSize: data.size, sourceUrl: '' }));
        toast({ title: 'IPA uploaded' });
      } else {
        toast({ title: 'Upload failed', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Upload failed', variant: 'destructive' });
    } finally {
      setIpaUploading(false);
    }
  };

  const handleUploadScreenshots = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setScreenshotUploading(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }
      const res = await fetch('/api/upload/screenshot', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        setAppForm((prev) => ({
          ...prev,
          screenshotFileNames: [...prev.screenshotFileNames, ...data.map((d: { fileName: string }) => d.fileName)],
          screenshotUrls: [],
        }));
        toast({ title: `${data.length} screenshot(s) uploaded` });
      } else {
        toast({ title: 'Upload failed', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Upload failed', variant: 'destructive' });
    } finally {
      setScreenshotUploading(false);
    }
  };

  const handleAddScreenshotUrl = () => {
    if (!newScreenshotUrl.trim()) return;
    setAppForm((prev) => ({
      ...prev,
      screenshotUrls: [...prev.screenshotUrls, newScreenshotUrl.trim()],
    }));
    setNewScreenshotUrl('');
  };

  const handleRemoveScreenshot = (index: number, type: 'url' | 'file') => {
    setAppForm((prev) => {
      if (type === 'url') {
        return { ...prev, screenshotUrls: prev.screenshotUrls.filter((_, i) => i !== index) };
      } else {
        return { ...prev, screenshotFileNames: prev.screenshotFileNames.filter((_, i) => i !== index) };
      }
    });
  };

  const handleAddPermission = () => {
    if (!newPermission.trim()) return;
    setAppForm((prev) => ({
      ...prev,
      permissions: [...prev.permissions, newPermission.trim()],
    }));
    setNewPermission('');
  };

  const handleRemovePermission = (index: number) => {
    setAppForm((prev) => ({
      ...prev,
      permissions: prev.permissions.filter((_, i) => i !== index),
    }));
  };

  const handleCopySourceUrl = () => {
    navigator.clipboard.writeText(previewSourceUrl);
    setSourceUrlCopied(true);
    toast({ title: 'Source URL copied to clipboard' });
    setTimeout(() => setSourceUrlCopied(false), 2000);
  };

  const handleViewJson = async () => {
    try {
      const res = await fetch('/api/source.json');
      const data = await res.json();
      setSourceJson(JSON.stringify(data, null, 2));
      setViewJsonOpen(true);
    } catch {
      toast({ title: 'Failed to fetch source JSON', variant: 'destructive' });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return 'N/A';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-orange-500/20">
              A
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">AltStore PAL Source</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">Manage your custom app source</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleViewJson} className="hidden sm:flex">
              <Eye className="w-4 h-4 mr-1.5" />
              Preview JSON
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopySourceUrl}>
              {sourceUrlCopied ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />}
              <span className="hidden sm:inline">Copy Source URL</span>
              <span className="sm:hidden">Copy</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* Source URL Card */}
        <Card className={`mb-6 ${!configForm.customBaseURL ? 'border-red-300 dark:border-red-800 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/30 dark:to-orange-950/30' : 'border-orange-200 dark:border-orange-900 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30'}`}>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className={`flex items-center gap-2 shrink-0 ${!configForm.customBaseURL ? 'text-red-700 dark:text-red-300' : 'text-orange-700 dark:text-orange-300'}`}>
                <LinkIcon className="w-5 h-5" />
                <span className="font-semibold text-sm">Source URL</span>
              </div>
              <div className="flex-1 min-w-0">
                {previewSourceUrl ? (
                  <code className="block text-sm bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 border border-orange-200 dark:border-orange-800 truncate font-mono">
                    {previewSourceUrl}
                  </code>
                ) : (
                  <div className="block text-sm bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 border border-red-200 dark:border-red-800 text-red-500 dark:text-red-400">
                    No source URL configured yet
                  </div>
                )}
              </div>
              <Button size="sm" variant="outline" onClick={handleCopySourceUrl} disabled={!previewSourceUrl} className={`shrink-0 ${!configForm.customBaseURL ? 'border-red-300 hover:bg-red-100 dark:border-red-700 dark:hover:bg-red-900' : 'border-orange-300 hover:bg-orange-100 dark:border-orange-700 dark:hover:bg-orange-900'}`}>
                {sourceUrlCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            {!configForm.customBaseURL ? (
              <div className="mt-2 space-y-1">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                  Action required: Set your Public Base URL in Settings to generate a valid AltStore source URL.
                </p>
                <p className="text-xs text-red-500/70 dark:text-red-400/60">
                  AltStore requires a public HTTPS URL. Go to Settings and enter your deployment URL (e.g. https://mysource.com).
                </p>
              </div>
            ) : (
              <p className="text-xs text-orange-600/70 dark:text-orange-400/70 mt-2">
                Add this URL in AltStore &rarr; Sources &rarr; Add Source to use your PAL source.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="apps" className="gap-1.5">
              <AppWindow className="w-4 h-4" />
              Apps ({apps.length})
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-1.5">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Apps Tab */}
          <TabsContent value="apps">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Your Apps</h2>
              <Button onClick={openNewAppDialog} className="gap-1.5">
                <Plus className="w-4 h-4" />
                Add App
              </Button>
            </div>

            {apps.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                    <Package className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No apps yet</h3>
                  <p className="text-muted-foreground text-sm max-w-md mx-auto mb-4">
                    Add your first app to start building your AltStore PAL source. You can upload IPA files or link to external download URLs.
                  </p>
                  <Button onClick={openNewAppDialog} className="gap-1.5">
                    <Plus className="w-4 h-4" />
                    Add Your First App
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {apps.map((app) => (
                  <Card key={app.id} className="group hover:shadow-lg transition-shadow duration-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-md"
                          style={{ backgroundColor: app.tintColor || '#007AFF' }}
                        >
                          {app.iconFileName ? (
                            <img
                              src={`/uploads/icons/${app.iconFileName}`}
                              alt={app.name}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                          ) : app.iconUrl ? (
                            <img
                              src={app.iconUrl}
                              alt={app.name}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                          ) : (
                            app.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className="text-base leading-tight truncate">{app.name}</CardTitle>
                          <CardDescription className="text-xs truncate">{app.bundleIdentifier}</CardDescription>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              v{app.version}
                            </Badge>
                            {app.featured && (
                              <Badge variant="default" className="text-[10px] px-1.5 py-0 bg-amber-500 text-white border-0">
                                <Star className="w-2.5 h-2.5 mr-0.5" />
                                Featured
                              </Badge>
                            )}
                            {app.beta && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-purple-300 text-purple-600">
                                <TestTube className="w-2.5 h-2.5 mr-0.5" />
                                Beta
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {app.subtitle && (
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{app.subtitle}</p>
                      )}
                      <div className="text-xs text-muted-foreground space-y-1 mb-3">
                        {app.developerName && <p>By {app.developerName}</p>}
                        <p>Size: {formatFileSize(app.ipaFileSize || app.size)}</p>
                        {app.ipaFileName && <p className="text-green-600 dark:text-green-400">IPA uploaded</p>}
                        {!app.ipaFileName && app.sourceUrl && <p className="text-blue-600 dark:text-blue-400">External URL</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => openEditAppDialog(app)}
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            setDeletingApp(app);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Source Settings</CardTitle>
                <CardDescription>
                  Configure how your AltStore PAL source appears to users.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="source-name">Source Name</Label>
                    <Input
                      id="source-name"
                      value={configForm.name}
                      onChange={(e) => setConfigForm({ ...configForm, name: e.target.value })}
                      placeholder="My AltStore Source"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="source-id">Bundle Identifier</Label>
                    <Input
                      id="source-id"
                      value={configForm.identifier}
                      onChange={(e) => setConfigForm({ ...configForm, identifier: e.target.value })}
                      placeholder="com.example.altstore.source"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source-subtitle">Subtitle</Label>
                  <Input
                    id="source-subtitle"
                    value={configForm.subtitle}
                    onChange={(e) => setConfigForm({ ...configForm, subtitle: e.target.value })}
                    placeholder="A short tagline for your source"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source-desc">Description</Label>
                  <Textarea
                    id="source-desc"
                    value={configForm.description}
                    onChange={(e) => setConfigForm({ ...configForm, description: e.target.value })}
                    placeholder="Describe your source..."
                    rows={3}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="source-website">
                      <Globe className="w-3.5 h-3.5 inline mr-1.5" />
                      Website
                    </Label>
                    <Input
                      id="source-website"
                      value={configForm.website}
                      onChange={(e) => setConfigForm({ ...configForm, website: e.target.value })}
                      placeholder="https://example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="source-tint">
                      <Palette className="w-3.5 h-3.5 inline mr-1.5" />
                      Tint Color
                    </Label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={configForm.tintColor}
                        onChange={(e) => setConfigForm({ ...configForm, tintColor: e.target.value })}
                        className="w-10 h-10 rounded-lg border cursor-pointer bg-transparent"
                      />
                      <Input
                        id="source-tint"
                        value={configForm.tintColor}
                        onChange={(e) => setConfigForm({ ...configForm, tintColor: e.target.value })}
                        placeholder="#007AFF"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source-icon">Icon URL</Label>
                  <Input
                    id="source-icon"
                    value={configForm.iconUrl}
                    onChange={(e) => setConfigForm({ ...configForm, iconUrl: e.target.value })}
                    placeholder="https://example.com/icon.png"
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave empty to use the default icon. Recommended: 256x256px PNG.
                  </p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="source-base-url" className="text-base font-semibold">
                    <Globe className="w-4 h-4 inline mr-1.5" />
                    Public Base URL
                  </Label>
                  <Input
                    id="source-base-url"
                    value={configForm.customBaseURL}
                    onChange={(e) => setConfigForm({ ...configForm, customBaseURL: e.target.value })}
                    placeholder="https://mysource.com"
                  />
                  <p className="text-xs text-muted-foreground">
                    <strong>Required for AltStore.</strong> This is the public HTTPS URL where you deploy this source manager
                    (without the trailing slash). AltStore will use this to build download links for apps.
                    Example: <code className="bg-muted px-1 rounded">https://mysource.com</code>
                  </p>
                </div>
                <Button onClick={handleSaveConfig} disabled={configSaving}>
                  {configSaving ? 'Saving...' : 'Save Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t py-4 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-xs text-muted-foreground">
          AltStore PAL Source Manager &mdash; Host your own apps for AltStore
        </div>
      </footer>

      {/* Add/Edit App Dialog */}
      <Dialog open={appDialogOpen} onOpenChange={setAppDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingApp ? 'Edit App' : 'Add New App'}</DialogTitle>
            <DialogDescription>
              {editingApp
                ? 'Update the app details for your AltStore source.'
                : 'Fill in the details to add a new app to your source.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-2">
            {/* Basic Info */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                Basic Information
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="app-name">App Name *</Label>
                  <Input
                    id="app-name"
                    value={appForm.name}
                    onChange={(e) => setAppForm({ ...appForm, name: e.target.value })}
                    placeholder="My App"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-bundle">Bundle Identifier *</Label>
                  <Input
                    id="app-bundle"
                    value={appForm.bundleIdentifier}
                    onChange={(e) => setAppForm({ ...appForm, bundleIdentifier: e.target.value })}
                    placeholder="com.example.myapp"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-dev">Developer Name</Label>
                  <Input
                    id="app-dev"
                    value={appForm.developerName}
                    onChange={(e) => setAppForm({ ...appForm, developerName: e.target.value })}
                    placeholder="Developer"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-subtitle">Subtitle</Label>
                  <Input
                    id="app-subtitle"
                    value={appForm.subtitle}
                    onChange={(e) => setAppForm({ ...appForm, subtitle: e.target.value })}
                    placeholder="A short description"
                  />
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <Label htmlFor="app-description">Description</Label>
                <Textarea
                  id="app-description"
                  value={appForm.description}
                  onChange={(e) => setAppForm({ ...appForm, description: e.target.value })}
                  placeholder="Describe what this app does..."
                  rows={4}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="app-version">Version</Label>
                  <Input
                    id="app-version"
                    value={appForm.version}
                    onChange={(e) => setAppForm({ ...appForm, version: e.target.value })}
                    placeholder="1.0.0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-build">Build Version</Label>
                  <Input
                    id="app-build"
                    value={appForm.buildVersion}
                    onChange={(e) => setAppForm({ ...appForm, buildVersion: e.target.value })}
                    placeholder="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-category">Category</Label>
                  <Input
                    id="app-category"
                    value={appForm.category}
                    onChange={(e) => setAppForm({ ...appForm, category: e.target.value })}
                    placeholder="utilities"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* IPA / Download */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                <Upload className="w-4 h-4" />
                App Download
              </h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Label className="shrink-0">Upload IPA</Label>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept=".ipa"
                      onChange={handleUploadIpa}
                      className="block w-full text-sm text-muted-foreground
                        file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0
                        file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground
                        hover:file:bg-primary/90 file:cursor-pointer file:transition-colors"
                      disabled={ipaUploading}
                    />
                    {ipaUploading && <p className="text-xs text-muted-foreground mt-1">Uploading...</p>}
                    {appForm.ipaFileName && (
                      <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                        Uploaded: {appForm.ipaFileName} ({formatFileSize(appForm.ipaFileSize)})
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="shrink-0">— or —</div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-source-url">
                    <ExternalLink className="w-3.5 h-3.5 inline mr-1.5" />
                    External Download URL
                  </Label>
                  <Input
                    id="app-source-url"
                    value={appForm.sourceUrl}
                    onChange={(e) => setAppForm({ ...appForm, sourceUrl: e.target.value })}
                    placeholder="https://example.com/app.ipa"
                    disabled={!!appForm.ipaFileName}
                  />
                  <p className="text-xs text-muted-foreground">
                    Direct link to the .ipa file. Leave empty if you uploaded an IPA above.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-github">
                    <Github className="w-3.5 h-3.5 inline mr-1.5" />
                    Source Code URL
                  </Label>
                  <Input
                    id="app-github"
                    value={appForm.githubUrl}
                    onChange={(e) => setAppForm({ ...appForm, githubUrl: e.target.value })}
                    placeholder="https://github.com/user/repo"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Icon */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4" />
                App Icon
              </h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-xl shrink-0 shadow-md border-2 border-dashed border-muted-foreground/30"
                    style={{ backgroundColor: appForm.tintColor }}
                  >
                    {appForm.iconFileName ? (
                      <img src={`/uploads/icons/${appForm.iconFileName}`} alt="Icon" className="w-16 h-16 rounded-2xl object-cover" />
                    ) : appForm.iconUrl ? (
                      <img src={appForm.iconUrl} alt="Icon" className="w-16 h-16 rounded-2xl object-cover" />
                    ) : (
                      appForm.name ? appForm.name.charAt(0).toUpperCase() : '?'
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadIcon}
                      className="block w-full text-sm text-muted-foreground
                        file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0
                        file:text-sm file:font-semibold file:bg-secondary file:text-secondary-foreground
                        hover:file:bg-secondary/80 file:cursor-pointer file:transition-colors"
                      disabled={iconUploading}
                    />
                    {iconUploading && <p className="text-xs text-muted-foreground mt-1">Uploading...</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="app-icon-url">— or Icon URL</Label>
                  <Input
                    id="app-icon-url"
                    value={appForm.iconUrl}
                    onChange={(e) => setAppForm({ ...appForm, iconUrl: e.target.value })}
                    placeholder="https://example.com/icon.png"
                    disabled={!!appForm.iconFileName}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Screenshots */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4" />
                Screenshots
              </h4>
              <div className="space-y-3">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUploadScreenshots}
                  className="block w-full text-sm text-muted-foreground
                    file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0
                    file:text-sm file:font-semibold file:bg-secondary file:text-secondary-foreground
                    hover:file:bg-secondary/80 file:cursor-pointer file:transition-colors"
                  disabled={screenshotUploading}
                />
                {screenshotUploading && <p className="text-xs text-muted-foreground">Uploading...</p>}

                {/* Screenshot thumbnails */}
                {(appForm.screenshotFileNames.length > 0 || appForm.screenshotUrls.length > 0) && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {appForm.screenshotFileNames.map((fileName, idx) => (
                      <div key={`file-${idx}`} className="relative group">
                        <img
                          src={`/uploads/screenshots/${fileName}`}
                          alt={`Screenshot ${idx + 1}`}
                          className="w-full h-20 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveScreenshot(idx, 'file')}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {appForm.screenshotUrls.map((url, idx) => (
                      <div key={`url-${idx}`} className="relative group">
                        <img
                          src={url}
                          alt={`Screenshot ${idx + 1}`}
                          className="w-full h-20 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveScreenshot(idx, 'url')}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <Input
                    value={newScreenshotUrl}
                    onChange={(e) => setNewScreenshotUrl(e.target.value)}
                    placeholder="https://example.com/screenshot.png"
                    className="flex-1"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddScreenshotUrl()}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={handleAddScreenshotUrl}>
                    Add URL
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            {/* Permissions */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                Privacy Permissions
              </h4>
              <div className="space-y-3">
                {appForm.permissions.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {appForm.permissions.map((perm, idx) => (
                      <Badge key={idx} variant="secondary" className="gap-1">
                        {perm}
                        <button
                          type="button"
                          onClick={() => handleRemovePermission(idx)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    value={newPermission}
                    onChange={(e) => setNewPermission(e.target.value)}
                    placeholder="e.g., Camera, Photos, Location"
                    className="flex-1"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddPermission()}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={handleAddPermission}>
                    Add
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            {/* Appearance & Flags */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                <Palette className="w-4 h-4" />
                Appearance & Flags
              </h4>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="space-y-2">
                    <Label>Tint Color</Label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={appForm.tintColor}
                        onChange={(e) => setAppForm({ ...appForm, tintColor: e.target.value })}
                        className="w-10 h-10 rounded-lg border cursor-pointer bg-transparent"
                      />
                      <Input
                        value={appForm.tintColor}
                        onChange={(e) => setAppForm({ ...appForm, tintColor: e.target.value })}
                        className="w-32"
                      />
                    </div>
                  </div>
                  <div className="space-y-4 flex-1">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="app-featured" className="flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5" />
                        Featured
                      </Label>
                      <Switch
                        id="app-featured"
                        checked={appForm.featured}
                        onCheckedChange={(checked) => setAppForm({ ...appForm, featured: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="app-beta" className="flex items-center gap-1.5">
                        <TestTube className="w-3.5 h-3.5" />
                        Beta
                      </Label>
                      <Switch
                        id="app-beta"
                        checked={appForm.beta}
                        onCheckedChange={(checked) => setAppForm({ ...appForm, beta: checked })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAppDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveApp} disabled={appSaving}>
              {appSaving ? 'Saving...' : editingApp ? 'Update App' : 'Add App'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete App</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deletingApp?.name}</strong>? This action cannot be
              undone. All uploaded files (icon, IPA, screenshots) will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteApp}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View JSON Dialog */}
      <Dialog open={viewJsonOpen} onOpenChange={setViewJsonOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Source JSON Preview</DialogTitle>
            <DialogDescription>
              This is the JSON that AltStore will receive when it fetches your source.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-zinc-950 text-zinc-100 rounded-lg p-4 overflow-auto max-h-[60vh]">
            <pre className="text-xs font-mono whitespace-pre-wrap">{sourceJson}</pre>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(sourceJson);
                toast({ title: 'JSON copied to clipboard' });
              }}
            >
              <Copy className="w-4 h-4 mr-1.5" />
              Copy JSON
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}