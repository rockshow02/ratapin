import api from './api';

const mediaService = {

  getAll: async () => {
    const response = await api.get('/upload/list');
    return response.data;
  },

  delete: async (folder, filename) => {
    const response = await api.delete('/upload', {
      data: { filename, folder }
    });
    return response.data;
  },

  bulkDelete: async (files) => {
  try {
    const response = await api.post('/upload/bulk-delete', {
      files: files.map(file => ({
        filename: file.filename,
        folder: file.folder
      }))
    });
    return response.data;
  } catch (error) {
    throw error;
  }
}
};

export default mediaService;
