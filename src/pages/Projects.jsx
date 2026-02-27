import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjects, createProject, updateProject, deleteProject } from '../services/adminApi';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: null, // File object for uploading
    imagePreview: '', // For previewing the uploaded image
    technologies: '',
    githubLink: '',
    liveLink: '',
    featured: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (error) {
      toast.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'image' && type === 'file') {
      const file = e.target.files[0];
      if (file) {
        setFormData({
          ...formData,
          image: file,
          imagePreview: URL.createObjectURL(file)
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Create FormData object for multipart/form-data
      const formDataObj = new FormData();
      formDataObj.append('title', formData.title);
      formDataObj.append('description', formData.description);
      if (formData.image) {
        formDataObj.append('image', formData.image);
      }
      formDataObj.append('technologies', formData.technologies);
      if (formData.githubLink) {
        formDataObj.append('githubLink', formData.githubLink);
      }
      if (formData.liveLink) {
        formDataObj.append('liveLink', formData.liveLink);
      }
      formDataObj.append('featured', formData.featured);

      let response;
      if (editingProject) {
        response = await updateProject(editingProject._id, formDataObj);
        toast.success(response.message || 'Project updated successfully!');
      } else {
        response = await createProject(formDataObj);
        toast.success(response.message || 'Project created successfully!');
      }
      
      resetForm();
      fetchProjects();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Operation failed');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      description: project.description,
      image: null, // Reset file input
      imagePreview: project.image || '', // Show existing image
      technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : project.technologies,
      githubLink: project.githubLink || '',
      liveLink: project.liveLink || '',
      featured: project.featured || false
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        const response = await deleteProject(id);
        toast.success(response.message || 'Project deleted successfully!');
        fetchProjects();
      } catch (error) {
        toast.error(error.response?.data?.message || error.message || 'Failed to delete project');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      image: null,
      imagePreview: '',
      technologies: '',
      githubLink: '',
      liveLink: '',
      featured: false
    });
    setEditingProject(null);
    setShowForm(false);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Projects Management</h1>
          <div className="flex space-x-4">
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn-primary"
            >
              {showForm ? 'Cancel' : 'Add New Project'}
            </button>
            <button
              onClick={logout}
              className="btn-secondary"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Project Form */}
        {showForm && (
          <div className="card mb-8 p-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingProject ? 'Edit Project' : 'Add New Project'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    className="input-field"
                    value={formData.title}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Image (Upload) *
                  </label>
                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    className="input-field"
                    onChange={handleInputChange}
                  />
                  {formData.imagePreview && (
                    <div className="mt-2">
                      <img 
                        src={formData.imagePreview} 
                        alt="Preview" 
                        className="w-32 h-32 object-cover rounded border"
                      />
                    </div>
                  )}
                  {editingProject && !formData.imagePreview && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Current image will be kept if no new image is uploaded</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  name="description"
                  rows="3"
                  required
                  className="input-field"
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Technologies (comma separated) *
                  </label>
                  <input
                    type="text"
                    name="technologies"
                    required
                    placeholder="React, Node.js, MongoDB"
                    className="input-field"
                    value={formData.technologies}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    GitHub Link
                  </label>
                  <input
                    type="url"
                    name="githubLink"
                    className="input-field"
                    value={formData.githubLink}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Live Demo Link
                  </label>
                  <input
                    type="url"
                    name="liveLink"
                    className="input-field"
                    value={formData.liveLink}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="flex items-center pt-6">
                  <input
                    type="checkbox"
                    name="featured"
                    className="h-4 w-4 text-blue-600 rounded"
                    checked={formData.featured}
                    onChange={handleInputChange}
                  />
                  <label className="ml-2 block text-sm text-gray-700">
                    Featured Project
                  </label>
                </div>
              </div>

              <div className="flex space-x-3">
                <button type="submit" className="btn-primary">
                  {editingProject ? 'Update Project' : 'Create Project'}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Projects List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(projects) && projects.map((project) => (
            <div key={project._id} className="card overflow-hidden">
              {project.image && (
                <img 
                  src={project.image} 
                  alt={project.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                  {project.featured && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Featured
                    </span>
                  )}
                </div>
                
                <p className="mt-2 text-gray-600 text-sm line-clamp-3">
                  {project.description}
                </p>
                
                <div className="mt-4 flex flex-wrap gap-2">
                  {Array.isArray(project.technologies) ? (
                    project.technologies.map((tech, index) => (
                      <span 
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        {tech}
                      </span>
                    ))
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {project.technologies}
                    </span>
                  )}
                </div>
                
                <div className="mt-4 flex space-x-3">
                  <button
                    onClick={() => handleEdit(project)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(project._id)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {(Array.isArray(projects) ? projects.length === 0 : true) && !showForm && (
          <div className="text-center py-12">
            <p className="text-gray-500">No projects found. Add your first project!</p>
          </div>
        )}
      </div>
      
      <ToastContainer />
    </div>
  );
}