'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, ChangeEvent } from 'react';
import AdminSidebar from '../../../components/AdminSidebar';

interface NewsItem {
  id: number
  title: string
  content: string
  priority: string
  category: string | null
  targetAudience: string
  displayPosition: string
  imageUrl: string | null
  active: boolean
  createdAt: string
  expiresAt: string | null
}

interface NewsFormState {
  title: string
  category: string
  content: string
  priority: string
  targetAudience: string
  displayPosition: string
  imageUrl: string
  active: boolean
  expiresAt: string
}

const defaultFormState: NewsFormState = {
  title: '',
  category: '',
  content: '',
  priority: 'MEDIUM',
  targetAudience: 'ALL',
  displayPosition: 'BANNER',
  imageUrl: '',
  active: false,
  expiresAt: '',
};

const formatDateTimeLocal = (value: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
};

const inputClasses = 'w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none';
const selectClasses = inputClasses;

export default function AdminNewsPage() {
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState<NewsFormState>(defaultFormState);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');

  const resetForm = () => {
    setFormValues(defaultFormState);
    setImageUploadError('');
    setIsImageUploading(false);
    setEditingItem(null);
    setIsEditing(false);
  };

  const buildPayload = () => ({
    title: formValues.title.trim(),
    content: formValues.content.trim(),
    priority: formValues.priority || 'MEDIUM',
    category: formValues.category.trim() || null,
    targetAudience: formValues.targetAudience || 'ALL',
    displayPosition: formValues.displayPosition || 'BANNER',
    imageUrl: formValues.imageUrl.trim() || null,
    active: formValues.active,
    expiresAt: formValues.expiresAt || null,
  });

  const getTokenFromCookie = () => {
    return document.cookie
      .split('; ')
      .find((row) => row.startsWith('token='))
      ?.split('=')[1];
  };

  useEffect(() => {
    const fetchNewsItems = async () => {
      try {
        const token = getTokenFromCookie();

        const response = await fetch('/api/admin/news', {
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setNewsItems(data);
        }
      } catch (error) {
        console.error('Error fetching news items:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNewsItems();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const token = getTokenFromCookie();
      const payload = buildPayload();
      payload.expiresAt = payload.expiresAt ? new Date(payload.expiresAt).toISOString() : null;

      if (payload.displayPosition === 'PAID_AD' && !payload.imageUrl) {
        setErrorMessage('Sponsored ads require an image. Please upload a file or provide an image URL.');
        setIsSubmitting(false);
        return;
      }

      const response = await fetch('/api/admin/news', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setSuccessMessage('News published successfully');
        resetForm();
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        const errorData = await response.json();
        setErrorMessage(`Error: ${errorData.message || 'Failed to publish news'}`);
      }
    } catch (error) {
      setErrorMessage('Error: Failed to publish news. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: NewsItem) => {
    setEditingItem(item);
    setFormValues({
      title: item.title,
      category: item.category ?? '',
      content: item.content,
      priority: item.priority || 'MEDIUM',
      targetAudience: item.targetAudience || 'ALL',
      displayPosition: item.displayPosition || 'BANNER',
      imageUrl: item.imageUrl ?? '',
      active: item.active,
      expiresAt: formatDateTimeLocal(item.expiresAt),
    });
    setImageUploadError('');
    setErrorMessage('');
    setSuccessMessage('');
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingItem) return;

    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const token = getTokenFromCookie();
      const payload = {
        id: editingItem.id,
        ...buildPayload(),
      };
      payload.expiresAt = payload.expiresAt ? new Date(payload.expiresAt).toISOString() : null;

      if (payload.displayPosition === 'PAID_AD' && !payload.imageUrl) {
        setErrorMessage('Sponsored ads require an image. Please upload a file or provide an image URL.');
        setIsSubmitting(false);
        return;
      }

      const response = await fetch('/api/admin/news', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setSuccessMessage('News item updated successfully');
        resetForm();
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        const errorData = await response.json();
        setErrorMessage(`Error: ${errorData.message || 'Failed to update news'}`);
      }
    } catch (error) {
      setErrorMessage('Error: Failed to update news. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setImageUploadError('Please upload an image smaller than 5MB.');
      event.target.value = '';
      return;
    }

    setIsImageUploading(true);
    setImageUploadError('');

    try {
      const token = getTokenFromCookie();
      const uploadData = new FormData();
      uploadData.append('image', file);

      const response = await fetch('/api/admin/news/upload', {
        method: 'POST',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: 'include',
        body: uploadData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to upload image');
      }

      const data = await response.json();
      setFormValues((prev) => ({ ...prev, imageUrl: data.url }));
      setSuccessMessage('Image uploaded successfully');
      setErrorMessage('');
    } catch (error: any) {
      setImageUploadError(error?.message || 'Failed to upload image');
    } finally {
      setIsImageUploading(false);
      event.target.value = '';
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this news item?')) {
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const token = getTokenFromCookie();

      const response = await fetch('/api/admin/news', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setSuccessMessage('News item deleted successfully');
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        const errorData = await response.json();
        setErrorMessage(`Error: ${errorData.message || 'Failed to delete news'}`);
      }
    } catch (error) {
      setErrorMessage('Error: Failed to delete news. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin/news" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Manage news items</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Publish announcements, manage sponsored placements, and keep the job board fresh.
          </p>
        </div>

        {successMessage && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700" role="alert">
            <strong className="font-semibold">Success:</strong>
            <span className="ml-1 align-middle">{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            <strong className="font-semibold">Error:</strong>
            <span className="ml-1 align-middle">{errorMessage}</span>
          </div>
        )}

        <section className="mb-8 rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground mb-4">
            {isEditing ? 'Edit news item' : 'Publish new news item'}
          </h2>
          <form onSubmit={isEditing ? handleUpdate : handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-foreground mb-1">
                Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formValues.title}
                onChange={(event) => setFormValues((prev) => ({ ...prev, title: event.target.value }))}
                className={inputClasses}
                required
              />
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-foreground mb-1">
                Category
              </label>
              <input
                type="text"
                id="category"
                name="category"
                value={formValues.category}
                onChange={(event) => setFormValues((prev) => ({ ...prev, category: event.target.value }))}
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-foreground mb-1">
                Content
              </label>
              <textarea
                id="content"
                name="content"
                value={formValues.content}
                onChange={(event) => setFormValues((prev) => ({ ...prev, content: event.target.value }))}
                rows={5}
                className={`${inputClasses} resize-y`}
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-foreground mb-1">
                  Priority
                </label>
                <select
                  id="priority"
                  name="priority"
                  value={formValues.priority}
                  onChange={(event) => setFormValues((prev) => ({ ...prev, priority: event.target.value }))}
                  className={selectClasses}
                  required
                >
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
              <div>
                <label htmlFor="targetAudience" className="block text-sm font-medium text-foreground mb-1">
                  Target audience
                </label>
                <select
                  id="targetAudience"
                  name="targetAudience"
                  value={formValues.targetAudience}
                  onChange={(event) => setFormValues((prev) => ({ ...prev, targetAudience: event.target.value }))}
                  className={selectClasses}
                  required
                >
                  <option value="ALL">All users</option>
                  <option value="CANDIDATES">Candidates</option>
                  <option value="EMPLOYERS">Employers</option>
                </select>
              </div>
              <div>
                <label htmlFor="displayPosition" className="block text-sm font-medium text-foreground mb-1">
                  Display position
                </label>
                <select
                  id="displayPosition"
                  name="displayPosition"
                  value={formValues.displayPosition}
                  onChange={(event) => setFormValues((prev) => ({ ...prev, displayPosition: event.target.value }))}
                  className={selectClasses}
                  required
                >
                  <option value="BANNER">Banner</option>
                  <option value="SIDEBAR">Sidebar</option>
                  <option value="MODAL">Modal</option>
                  <option value="PAID_AD">Paid ad (home jobs grid)</option>
                </select>
              </div>
              <div>
                <label htmlFor="expiresAt" className="block text-sm font-medium text-foreground mb-1">
                  Expires at (optional)
                </label>
                <input
                  type="datetime-local"
                  id="expiresAt"
                  name="expiresAt"
                  value={formValues.expiresAt}
                  onChange={(event) => setFormValues((prev) => ({ ...prev, expiresAt: event.target.value }))}
                  className={inputClasses}
                />
              </div>
            </div>
            <div>
              <label htmlFor="imageFile" className="block text-sm font-medium text-foreground mb-1">
                Upload image
              </label>
              <input
                type="file"
                id="imageFile"
                name="imageFile"
                accept="image/*"
                onChange={handleImageFileChange}
                disabled={isImageUploading}
                className="w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:text-foreground hover:file:bg-muted/80"
              />
              {isImageUploading && <p className="mt-1 text-xs text-muted-foreground">Uploading image...</p>}
              {imageUploadError && <p className="mt-1 text-xs text-red-600">{imageUploadError}</p>}
            </div>
            <div>
              <label htmlFor="imageUrl" className="block text-sm font-medium text-foreground mb-1">
                Image URL
              </label>
              <input
                type="text"
                id="imageUrl"
                name="imageUrl"
                value={formValues.imageUrl}
                onChange={(event) => setFormValues((prev) => ({ ...prev, imageUrl: event.target.value }))}
                className={inputClasses}
              />
              {formValues.imageUrl && (
                <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground">Current image preview:</p>
                  <div className="overflow-hidden rounded-lg border border-border">
                    <img src={formValues.imageUrl} alt="News visual preview" className="max-h-48 w-full object-cover" />
                  </div>
                </div>
              )}
              {formValues.displayPosition === 'PAID_AD' && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Provide a high-quality image (ideally 3:2 ratio) for the sponsored card.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="active"
                name="active"
                checked={formValues.active}
                onChange={(event) => setFormValues((prev) => ({ ...prev, active: event.target.checked }))}
                className="h-4 w-4 accent-primary"
              />
              <label htmlFor="active" className="text-sm text-foreground">
                Active
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="submit" className="btn btn-primary btn-md" disabled={isSubmitting}>
                {isSubmitting ? 'Processing...' : isEditing ? 'Update news item' : 'Publish news item'}
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn btn-secondary btn-md"
                  disabled={isSubmitting}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Existing news items</h2>
            <span className="text-xs text-muted-foreground">
              Total articles: {newsItems.length}
            </span>
          </div>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading news items...</p>
          ) : newsItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">No news items found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border text-sm">
                <thead className="bg-muted/80 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold">Title</th>
                    <th className="px-6 py-3 text-left font-semibold">Category</th>
                    <th className="px-6 py-3 text-left font-semibold">Priority</th>
                    <th className="px-6 py-3 text-left font-semibold">Audience</th>
                    <th className="px-6 py-3 text-left font-semibold">Placement</th>
                    <th className="px-6 py-3 text-left font-semibold">Active</th>
                    <th className="px-6 py-3 text-left font-semibold">Expires</th>
                    <th className="px-6 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card/80">
                  {newsItems.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/60 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{item.title}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{item.category ?? '—'}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{item.priority}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{item.targetAudience}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{item.displayPosition}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{item.active ? 'Yes' : 'No'}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {item.expiresAt ? new Date(item.expiresAt).toLocaleString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right text-sm">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-primary hover:underline mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-destructive hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        </div>
      </main>
    </div>
  );
}
