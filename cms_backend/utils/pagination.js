// utils/pagination.js
/**
 * Parse pagination parameters from request query
 */
const parsePaginationParams = (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Parse sorting parameters from request query
 * Format: ?sortBy=field&sortOrder=asc
 * Multiple: ?sortBy=field1,field2&sortOrder=asc,desc
 */
const parseSortParams = (query, defaultSort = [['createdAt', 'DESC']]) => {
  if (!query.sortBy) {
    return defaultSort;
  }

  const sortBy = query.sortBy.split(',');
  const sortOrder = query.sortOrder ? query.sortOrder.split(',') : [];

  return sortBy.map((field, index) => [
    field,
    (sortOrder[index] || 'ASC').toUpperCase()
  ]);
};

/**
 * Build pagination response
 */
const buildPaginationResponse = (data, count, page, limit) => {
  const totalPages = Math.ceil(count / limit);
  
  return {
    data,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: count,
      itemsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    }
  };
};

/**
 * Parse filter parameters
 * Format: ?filter[field]=value&filter[field2]=value2
 */
const parseFilterParams = (query) => {
  const filters = {};
  
  Object.keys(query).forEach(key => {
    if (key.startsWith('filter[') && key.endsWith(']')) {
      const field = key.slice(7, -1); // Extract field name
      filters[field] = query[key];
    }
  });

  return filters;
};

/**
 * Parse search parameters with multiple fields
 * Format: ?search=keyword&searchFields=name,description
 */
const parseSearchParams = (query, defaultFields = []) => {
  const search = query.search || '';
  const searchFields = query.searchFields 
    ? query.searchFields.split(',') 
    : defaultFields;

  return { search, searchFields };
};

/**
 * Build where clause for Sequelize with search
 */
const buildSearchWhere = (search, fields) => {
  if (!search || fields.length === 0) return {};

  const { Op } = require('sequelize');
  
  return {
    [Op.or]: fields.map(field => ({
      [field]: {
        [Op.like]: `%${search}%`
      }
    }))
  };
};

/**
 * Build date range filter
 * Format: ?dateFrom=2024-01-01&dateTo=2024-12-31&dateField=createdAt
 */
const parseDateRangeParams = (query) => {
  const dateFrom = query.dateFrom;
  const dateTo = query.dateTo;
  const dateField = query.dateField || 'createdAt';

  if (!dateFrom && !dateTo) return {};

  const { Op } = require('sequelize');
  const dateFilter = {};

  if (dateFrom && dateTo) {
    dateFilter[dateField] = {
      [Op.between]: [new Date(dateFrom), new Date(dateTo)]
    };
  } else if (dateFrom) {
    dateFilter[dateField] = {
      [Op.gte]: new Date(dateFrom)
    };
  } else if (dateTo) {
    dateFilter[dateField] = {
      [Op.lte]: new Date(dateTo)
    };
  }

  return dateFilter;
};

module.exports = {
  parsePaginationParams,
  parseSortParams,
  buildPaginationResponse,
  parseFilterParams,
  parseSearchParams,
  buildSearchWhere,
  parseDateRangeParams
};