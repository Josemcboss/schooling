// Utilidad para respuestas exitosas
const successResponse = (res, message, data = null, statusCode = 200) => {
  const response = {
    success: true,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

// Utilidad para respuestas de error
const errorResponse = (res, message, statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message
  };

  if (errors !== null) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

// Utilidad para respuestas paginadas
const paginatedResponse = (res, message, data, pagination, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination: {
      total: pagination.total,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: pagination.totalPages,
      hasNextPage: pagination.page < pagination.totalPages,
      hasPrevPage: pagination.page > 1
    }
  });
};

// Utilidad para respuesta con metadata
const responseWithMetadata = (res, message, data, metadata, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    metadata
  });
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse,
  responseWithMetadata
};
