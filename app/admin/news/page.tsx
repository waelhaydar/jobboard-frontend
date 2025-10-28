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
}

const formatDateTimeLocal = (value: string | null) => {
  if (!value) return ''
  const date = new Date(value)
  const tzOffset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16)
}

export default function AdminNewsPage() {
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newsItems, setNewsItems] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formValues, setFormValues] = useState<NewsFormState>(defaultFormState)
  const [isImageUploading, setIsImageUploading] = useState(false)
  const [imageUploadError, setImageUploadError] = useState('')

  const resetForm = () => {
    setFormValues(defaultFormState)
    setImageUploadError('')
    setIsImageUploading(false)
    setEditingItem(null)
    setIsEditing(false)
  }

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
  })

  const getTokenFromCookie = () => {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('token='))
      ?.split('=')[1];
  };

  // Fetch existing news items on component mount
  useEffect(() => {
    const fetchNewsItems = async () => {
      try {
        const token = getTokenFromCookie();

        const response = await fetch('/api/admin/news', {
          headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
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
          ...(token && { 'Authorization': `Bearer ${token}` }),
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
    setEditingItem(item)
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
    })
    setImageUploadError('')
    setErrorMessage('')
    setSuccessMessage('')
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    resetForm()
  }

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
          ...(token && { 'Authorization': `Bearer ${token}` }),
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
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setImageUploadError('Please upload an image smaller than 5MB.')
      event.target.value = ''
      return
    }

    setIsImageUploading(true)
    setImageUploadError('')

    try {
      const token = getTokenFromCookie()
      const uploadData = new FormData()
      uploadData.append('image', file)

      const response = await fetch('/api/admin/news/upload', {
        method: 'POST',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: 'include',
        body: uploadData,
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message || 'Failed to upload image')
      }

      const data = await response.json()
      setFormValues(prev => ({ ...prev, imageUrl: data.url }))
      setSuccessMessage('Image uploaded successfully')
      setErrorMessage('')
    } catch (error: any) {
      setImageUploadError(error?.message || 'Failed to upload image')
    } finally {
      setIsImageUploading(false)
      event.target.value = ''
    }
  }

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
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setSuccessMessage('News item deleted successfully');
        // Refresh the page to show the updated list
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
    <div className="flex min-h-screen w-full bg-gray-900">
      <AdminSidebar currentPath="/admin/news" />

      {/* Main Content */}
      <main className="flex-1 p-6">
        <h1 className="text-3xl font-bold text-white mb-6">Manage News Items</h1>

        {successMessage && (
          <div className="bg-green-900 border border-green-400 text-green-300 px-4 py-3 rounded relative mb-4" role="alert">
            <strong className="font-bold">Success!</strong>
            <span className="block sm:inline"> {successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-900 border border-red-400 text-red-300 px-4 py-3 rounded relative mb-4" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline"> {errorMessage}</span>
          </div>
        )}

        {/* News Item Form */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">{isEditing ? 'Edit News Item' : 'Publish New News Item'}</h2>
          <form onSubmit={isEditing ? handleUpdate : handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-white text-sm font-bold mb-2">Title:</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formValues.title}
                onChange={(e) => setFormValues(prev => ({ ...prev, title: e.target.value }))}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
                required
              />
            </div>
            <div>
              <label htmlFor="category" className="block text-white text-sm font-bold mb-2">Category:</label>
              <input
                type="text"
                id="category"
                name="category"
                value={formValues.category}
                onChange={(e) => setFormValues(prev => ({ ...prev, category: e.target.value }))}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
              />
            </div>
            <div>
              <label htmlFor="content" className="block text-white text-sm font-bold mb-2">Content:</label>
              <textarea
                id="content"
                name="content"
                value={formValues.content}
                onChange={(e) => setFormValues(prev => ({ ...prev, content: e.target.value }))}
                rows={5}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
                required
              ></textarea>
            </div>
            <div>
              <label htmlFor="priority" className="block text-white text-sm font-bold mb-2">Priority:</label>
              <select
                id="priority"
                name="priority"
                value={formValues.priority}
                onChange={(e) => setFormValues(prev => ({ ...prev, priority: e.target.value }))}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
                required
              >
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
            <div>
              <label htmlFor="targetAudience" className="block text-white text-sm font-bold mb-2">Target Audience:</label>
              <select
                id="targetAudience"
                name="targetAudience"
                value={formValues.targetAudience}
                onChange={(e) => setFormValues(prev => ({ ...prev, targetAudience: e.target.value }))}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
                required
              >
                <option value="ALL">ALL</option>
                <option value="CANDIDATES">CANDIDATES</option>
                <option value="EMPLOYERS">EMPLOYERS</option>
              </select>
            </div>
            <div>
              <label htmlFor="displayPosition" className="block text-white text-sm font-bold mb-2">Display Position:</label>
              <select
                id="displayPosition"
                name="displayPosition"
                value={formValues.displayPosition}
                onChange={(e) => setFormValues(prev => ({ ...prev, displayPosition: e.target.value }))}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
                required
              >
                <option value="BANNER">BANNER</option>
                <option value="SIDEBAR">SIDEBAR</option>
                <option value="MODAL">MODAL</option>
                <option value="PAID_AD">PAID AD (Home Jobs Grid)</option>
              </select>
            </div>
            <div>
              <label htmlFor="imageFile" className="block text-white text-sm font-bold mb-2">Upload Image:</label>
              <input
                type="file"
                id="imageFile"
                name="imageFile"
                accept="image/*"
                onChange={handleImageFileChange}
                disabled={isImageUploading}
                className="w-full text-sm text-white"
              />
              {isImageUploading && <p className="mt-1 text-xs text-gray-300">Uploading image...</p>}
              {imageUploadError && <p className="mt-1 text-xs text-red-300">{imageUploadError}</p>}
            </div>
            <div>
              <label htmlFor="imageUrl" className="block text-white text-sm font-bold mb-2">Image URL:</label>
              <input
                type="text"
                id="imageUrl"
                name="imageUrl"
                value={formValues.imageUrl}
                onChange={(e) => setFormValues(prev => ({ ...prev, imageUrl: e.target.value }))}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
              />
              {formValues.imageUrl && (
                <div className="mt-2 space-y-1 text-xs text-gray-300">
                  <span className="font-semibold text-white">Current image URL:</span>
                  <p className="break-all">{formValues.imageUrl}</p>
                  <div className="mt-2">
                    <img
                      src={formValues.imageUrl}
                      alt="News visual preview"
                      className="max-h-40 rounded border border-gray-700 object-cover"
                    />
                  </div>
                </div>
              )}
              {formValues.displayPosition === 'PAID_AD' && (
                <p className="mt-1 text-xs text-gray-300">Provide a high-quality image (ideally 3:2 ratio) for the sponsored card.</p>
              )}
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="active"
                name="active"
                checked={formValues.active}
                onChange={(e) => setFormValues(prev => ({ ...prev, active: e.target.checked }))}
                className="mr-2 leading-tight"
              />
              <label htmlFor="active" className="text-sm text-white">Active</label>
            </div>
            <div>
              <label htmlFor="expiresAt" className="block text-white text-sm font-bold mb-2">Expires At (Optional):</label>
              <input
                type="datetime-local"
                id="expiresAt"
                name="expiresAt"
                value={formValues.expiresAt}
                onChange={(e) => setFormValues(prev => ({ ...prev, expiresAt: e.target.value }))}
                className="shadow appearance-none border border-gray-600 rounded w-full py-2 px-3 text-white leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
              />
            </div>
            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Processing...' : (isEditing ? 'Update News Item' : 'Publish News Item')}
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  disabled={isSubmitting}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Existing News Items List */}
        <section className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-white mb-4">Existing News Items</h2>
          {isLoading ? (
            <p className="text-white">Loading news items...</p>
          ) : newsItems.length === 0 ? (
            <p className="text-white">No news items found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Title</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Category</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Priority</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Target Audience</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Display Position</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Active</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Expires At</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {newsItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{item.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{item.category}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{item.priority}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{item.targetAudience}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{item.displayPosition}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{item.active ? 'Yes' : 'No'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{item.expiresAt ? new Date(item.expiresAt).toLocaleString() : 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-blue-400 hover:text-blue-300 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-400 hover:text-red-300"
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
      </main>
    </div>
  );
}
