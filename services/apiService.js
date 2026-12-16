import axios from 'axios'
import { API_BASE_URL } from '../config.js'
// llamadas a los servicios de la api
// El token de sesión viaja en todas las peticiones; el back decide quién eres a partir de él
export const setAuthToken = (token) => {
  if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete axios.defaults.headers.common.Authorization
}

// Si el servidor responde 401 con una sesión abierta, la pantalla de perfil vuelve al login
let onUnauthorized = null
export const setUnauthorizedHandler = (handler) => { onUnauthorized = handler }
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? ''
    if (error.response?.status === 401 && !url.endsWith('/auth/login') && axios.defaults.headers.common.Authorization) onUnauthorized?.()
    return Promise.reject(error)
  },
)

export const login = async (code) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, { code })
    return response.data // { token, user }
  } catch (error) {
    const err = new Error(error.response?.data?.message || error.message)
    err.status = error.response?.status
    throw err
  }
}

export const checkSession = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/auth/me`)
    return response.data.user
  } catch (error) {
    const err = new Error(error.response?.data?.message || error.message)
    err.status = error.response?.status
    throw err
  }
}
export const getEvents = async (params) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/events`, params ? { params } : undefined)
    return response.data
  } catch (error) { 
    throw new Error(error.message)
  }
}

export const getMunicipalities = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/municipalities`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getEventDensity = async (params) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/events/density`, { params })
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

export const getMunicipalityDensity = async (params) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/events/density/municipalities`, { params })
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

export const postEvent = async (eventData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/event`, eventData)
    return response.data
  }
  catch (error) {
    throw new Error(error.message)
  } 
}

export const updateEvent = async (eventId, eventData) => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/events/${encodeURIComponent(eventId)}`, eventData)
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

export const deleteEvent = async (eventId, userUid) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/events/${encodeURIComponent(eventId)}`, {
      data: { user_uid: userUid }
    })
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

export const getAllUsers = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/users`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const postUser = async (userData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/users`, userData)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getAllMovies = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/movies`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getSearchMovies = async (searchTerm) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/movies/search/${searchTerm}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getSeachUserByUsername = async (searchTerm) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/users/search/${searchTerm}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getSearchEventByTitle = async (searchTerm) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/events/search/${searchTerm}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getUserByUserUid = async (userUid) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/users/${userUid}`)
    return response.data
  } catch (error) {
    const err = new Error(error.message)
    err.status = error.response?.status // permite distinguir "no existe" (404) de un fallo de red
    throw err
  }
}

// Galerías de imágenes entre las que elige el organizador
export const getPosterGallery = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/images/posters`)
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

export const getAvatarGallery = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/images/avatars`)
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

// Sube una imagen propia (JPEG en base64) y devuelve su URL
export const uploadImage = async (kind, userUid, data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/images/${kind}`, { user_uid: userUid, data })
    return response.data.url
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

// Edita nombre, descripción y/o avatar (img_url) de un usuario
export const updateUser = async (userUid, userData) => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/users/${encodeURIComponent(userUid)}`, userData)
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

export const getEventsByUserUid = async (userUid) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/events/${userUid}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  } 
}

export const getSolicitudes = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/solicitudes`)
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

export const postSolicitud = async (solicitudData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/solicitudes`, solicitudData)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const updateSolicitudEstado = async (id, estado) => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/solicitudes/${id}/estado`, { estado })
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getEventById = async (eventId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/events/id/${eventId}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getUserLinksByUserUid = async (userUid) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user_links/${userUid}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  } 
}

export const getUserLinksById = async (eventId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user_links/id/${eventId}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getUserEventsByUserUid = async (userUid) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user_events/${userUid}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}
export const getUserEventsById = async (eventId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user_events/event_id/${eventId}`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getEuroCoins = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/euro-coins`)
    return response.data
  } catch (error) {
    throw new Error(error.message)
  }
}

export const removeMovie = async (userUid, movieId) => {
  await axios.post(`${API_BASE_URL}/users/remove-movie`, {
    user_uid: userUid,
    movie_id: movieId
  })
}

export const toggleWatched = async (userUid, movieId) => {
  await axios.post(`${API_BASE_URL}/users/toggle-movie-watched`, {
    user_uid: userUid,
    movie_id: movieId
  })
}

export const addMovie = async (userUid, movieId) => {
  await axios.post(`${API_BASE_URL}/users/add-movie`, {
    user_uid: userUid,
    movie_id: movieId,
    watched: 0
  })
}
// --- Panel de administración: organizadores ---
const adminError = (error) => new Error(error.response?.data?.message || error.message)

export const getOrganizers = async () => {
  try {
    return (await axios.get(`${API_BASE_URL}/admin/organizers`)).data
  } catch (error) {
    throw adminError(error)
  }
}

export const setOrganizerSuspended = async (userUid, suspended) => {
  try {
    return (await axios.patch(`${API_BASE_URL}/admin/organizers/${encodeURIComponent(userUid)}`, { suspended })).data
  } catch (error) {
    throw adminError(error)
  }
}

export const regenerateOrganizerCode = async (userUid) => {
  try {
    return (await axios.post(`${API_BASE_URL}/admin/organizers/${encodeURIComponent(userUid)}/code`)).data
  } catch (error) {
    throw adminError(error)
  }
}

// --- Visitas, destacados y estadísticas ---
export const getFeaturedEvents = async (limit = 6) => {
  try {
    return (await axios.get(`${API_BASE_URL}/events/featured`, { params: { limit } })).data
  } catch (error) {
    throw new Error(error.message)
  }
}

const seenViews = new Set() // una visita por evento y sesión de la app
export const trackEventView = (id) => {
  if (!id || seenViews.has(id)) return
  seenViews.add(id)
  axios.post(`${API_BASE_URL}/events/${encodeURIComponent(id)}/view`).catch(() => seenViews.delete(id))
}

export const getMyEventStats = async () => {
  try {
    return (await axios.get(`${API_BASE_URL}/stats/events`)).data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}
