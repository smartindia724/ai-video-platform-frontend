/**
 * API Service Layer - UPDATED for Multi-Generation Support
 * Handles all HTTP requests to the backend API for image and video generation
 */
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// TYPES & INTERFACES
// ============================================================

export type GenerationType = 'text-to-image' | 'image-to-image' | 'image-to-video' | 'text-to-video';
export type OutputType = 'image' | 'video';

export interface JobCreateResponse {
  job_id: string;
  status: string;
  generation_type: GenerationType;
  output_type: OutputType;
}

export interface JobStatusResponse {
  job_id: string;
  generation_type: GenerationType;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  output_type: OutputType;
  created_at: string;
}

export interface GenerationStats {
  total_jobs: number;
  by_type: Record<string, number>;
  by_status: Record<string, number>;
  by_type_and_status: Record<string, number>;
}

// ============================================================
// TEXT-TO-IMAGE GENERATION
// ============================================================

export interface TextToImageParams {
  prompt: string;
  width?: number;
  height?: number;
}

/**
 * Generate image from text prompt only
 * No image upload required
 */
export async function generateTextToImage(params: TextToImageParams): Promise<JobCreateResponse> {
  const formData = new FormData();
  formData.append('prompt', params.prompt);
  
  if (params.width) formData.append('width', params.width.toString());
  if (params.height) formData.append('height', params.height.toString());

  const response = await api.post<JobCreateResponse>('/generate/text-to-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

// ============================================================
// IMAGE-TO-IMAGE GENERATION
// ============================================================

export interface ImageToImageParams {
  image: File;
  prompt: string;
  strength?: number; // 0-1, how much to transform
}

/**
 * Transform image based on prompt
 * Requires image upload
 */
export async function generateImageToImage(params: ImageToImageParams): Promise<JobCreateResponse> {
  const formData = new FormData();
  formData.append('image', params.image);
  formData.append('prompt', params.prompt);
  
  if (params.strength) formData.append('strength', params.strength.toString());

  const response = await api.post<JobCreateResponse>('/generate/image-to-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

// ============================================================
// IMAGE-TO-VIDEO GENERATION
// ============================================================

export interface ImageToVideoParams {
  image: File;
  prompt: string;
  duration?: number; // seconds
  fps?: number;
}

/**
 * Generate video from image and prompt
 * Original functionality
 */
export async function generateImageToVideo(params: ImageToVideoParams): Promise<JobCreateResponse> {
  const formData = new FormData();
  formData.append('image', params.image);
  formData.append('prompt', params.prompt);
  
  if (params.duration) formData.append('duration', params.duration.toString());
  if (params.fps) formData.append('fps', params.fps.toString());

  const response = await api.post<JobCreateResponse>('/generate/image-to-video', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

// ============================================================
// TEXT-TO-VIDEO GENERATION
// ============================================================

export interface TextToVideoParams {
  prompt: string;
  duration?: number; // seconds
  fps?: number;
  width?: number;
  height?: number;
}

/**
 * Generate video from text prompt only
 * No image upload required
 */
export async function generateTextToVideo(params: TextToVideoParams): Promise<JobCreateResponse> {
  const formData = new FormData();
  formData.append('prompt', params.prompt);
  
  if (params.duration) formData.append('duration', params.duration.toString());
  if (params.fps) formData.append('fps', params.fps.toString());
  if (params.width) formData.append('width', params.width.toString());
  if (params.height) formData.append('height', params.height.toString());

  const response = await api.post<JobCreateResponse>('/generate/text-to-video', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

// ============================================================
// GENERIC GENERATION (Flexible)
// ============================================================

export interface GenericGenerationParams {
  generationType: GenerationType;
  prompt: string;
  image?: File;
  duration?: number;
  fps?: number;
  width?: number;
  height?: number;
  strength?: number;
}

/**
 * Generic generation function that handles any type
 * Use this for flexible forms where type is selected by user
 */
export async function generateContent(params: GenericGenerationParams): Promise<JobCreateResponse> {
  if (params.generationType === 'text-to-image') {
    return generateTextToImage({
      prompt: params.prompt,
      width: params.width,
      height: params.height,
    });
  }
  
  if (params.generationType === 'image-to-image') {
    if (!params.image) throw new Error('Image is required for image-to-image generation');
    return generateImageToImage({
      image: params.image,
      prompt: params.prompt,
      strength: params.strength,
    });
  }
  
  if (params.generationType === 'image-to-video') {
    if (!params.image) throw new Error('Image is required for image-to-video generation');
    return generateImageToVideo({
      image: params.image,
      prompt: params.prompt,
      duration: params.duration,
      fps: params.fps,
    });
  }
  
  if (params.generationType === 'text-to-video') {
    return generateTextToVideo({
      prompt: params.prompt,
      duration: params.duration,
      fps: params.fps,
      width: params.width,
      height: params.height,
    });
  }

  // Fallback (should not be reached given the types)
  throw new Error(`Unsupported generation type: ${params.generationType}`);
}

// ============================================================
// LEGACY FUNCTION (Backward Compatibility)
// ============================================================

/**
 * Legacy function for backward compatibility
 * Routes to generateImageToVideo
 * @deprecated Use generateImageToVideo instead
 */
export async function generateVideo(image: File, prompt: string): Promise<JobCreateResponse> {
  return generateImageToVideo({ image, prompt });
}

// ============================================================
// JOB STATUS & RESULTS
// ============================================================

/**
 * Get job status
 */
export async function getJobStatus(jobId: string): Promise<JobStatusResponse> {
  const response = await api.get<JobStatusResponse>(`/status/${jobId}`);
  return response.data;
}

/**
 * Get result URL for download/display
 * Works for both images and videos
 */
export function getResultUrl(jobId: string): string {
  return `${API_BASE_URL}/result/${jobId}`;
}

/**
 * Download result file
 * Automatically determines if it's an image or video
 */
export async function downloadResult(jobId: string, filename?: string): Promise<Blob> {
  const response = await api.get(`/result/${jobId}`, {
    responseType: 'blob',
  });
  
  // If filename provided, trigger download
  if (filename) {
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
  
  return response.data;
}

// ============================================================
// JOB MANAGEMENT
// ============================================================

/**
 * List all jobs, optionally filtered by type
 */
export async function listJobs(generationType?: GenerationType): Promise<JobStatusResponse[]> {
  const params = generationType ? { generation_type: generationType } : {};
  const response = await api.get<JobStatusResponse[]>('/jobs', { params });
  return response.data;
}

/**
 * Get generation statistics
 */
export async function getStats(): Promise<GenerationStats> {
  const response = await api.get<GenerationStats>('/stats');
  return response.data;
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Check if job is completed
 */
export function isJobCompleted(status: JobStatusResponse): boolean {
  return status.status === 'completed';
}

/**
 * Check if job failed
 */
export function isJobFailed(status: JobStatusResponse): boolean {
  return status.status === 'failed';
}

/**
 * Check if job is processing
 */
export function isJobProcessing(status: JobStatusResponse): boolean {
  return status.status === 'processing' || status.status === 'pending';
}

/**
 * Get file extension based on output type
 */
export function getFileExtension(outputType: OutputType): string {
  return outputType === 'image' ? 'png' : 'mp4';
}

/**
 * Get media type based on output type
 */
export function getMediaType(outputType: OutputType): string {
  return outputType === 'image' ? 'image/png' : 'video/mp4';
}

/**
 * Poll job status until completion
 * Returns final status or throws error
 */
export async function pollJobStatus(
  jobId: string,
  options: {
    interval?: number; // milliseconds between polls (default: 3000)
    maxAttempts?: number; // max number of polls (default: 100)
    onUpdate?: (status: JobStatusResponse) => void; // callback on each update
  } = {}
): Promise<JobStatusResponse> {
  const { interval = 3000, maxAttempts = 100, onUpdate } = options;
  
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const status = await getJobStatus(jobId);
    
    if (onUpdate) {
      onUpdate(status);
    }
    
    if (isJobCompleted(status)) {
      return status;
    }
    
    if (isJobFailed(status)) {
      throw new Error(`Job ${jobId} failed`);
    }
    
    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  
  throw new Error(`Job ${jobId} timed out after ${maxAttempts} attempts`);
}

// ============================================================
// VALIDATION HELPERS
// ============================================================

/**
 * Validate image file
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a PNG or JPG image',
    };
  }
  
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size must be less than 10MB',
    };
  }
  
  return { valid: true };
}

/**
 * Validate prompt
 */
export function validatePrompt(prompt: string): { valid: boolean; error?: string } {
  if (!prompt.trim()) {
    return {
      valid: false,
      error: 'Please enter a prompt',
    };
  }
  
  if (prompt.length > 1000) {
    return {
      valid: false,
      error: 'Prompt must be less than 1000 characters',
    };
  }
  
  return { valid: true };
}

/**
 * Validate generation request based on type
 */
export function validateGenerationRequest(
  generationType: GenerationType,
  prompt: string,
  image?: File
): { valid: boolean; error?: string } {
  // Validate prompt
  const promptValidation = validatePrompt(prompt);
  if (!promptValidation.valid) {
    return promptValidation;
  }
  
  // Validate image if required
  const imageRequiredTypes: GenerationType[] = ['image-to-image', 'image-to-video'];
  if (imageRequiredTypes.includes(generationType)) {
    if (!image) {
      return {
        valid: false,
        error: `${generationType} requires an image upload`,
      };
    }
    
    const imageValidation = validateImageFile(image);
    if (!imageValidation.valid) {
      return imageValidation;
    }
  }
  
  return { valid: true };
}

export default api;




// Old Code (commented out): ----------------------------------------

// /**
//  * API Service Layer
//  * Handles all HTTP requests to the backend API
//  */
// import axios from 'axios';

// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// export interface JobCreateResponse {
//   job_id: string;
//   status: string;
// }

// export interface JobStatusResponse {
//   job_id: string;
//   status: 'pending' | 'processing' | 'completed' | 'failed';
//   created_at: string;
// }

// // Mock state for cloud preview fallback
// const mockJobs = new Map<string, { status: string, startTime: number }>();

// /**
//  * Generate video from image and prompt
//  */
// export async function generateVideo(
//   image: File,
//   prompt: string
// ): Promise<JobCreateResponse> {
//   try {
//     const formData = new FormData();
//     formData.append('image', image);
//     formData.append('prompt', prompt);

//     const response = await api.post<JobCreateResponse>('/generate', formData, {
//       headers: {
//         'Content-Type': 'multipart/form-data',
//       },
//     });

//     return response.data;
//   } catch (error: any) {
//     // Fallback to mock implementation if backend is unreachable (e.g. in cloud preview)
//     if (error.message === 'Network Error') {
//       console.warn('Network Error detected. Falling back to mock implementation for preview.');
//       const jobId = `mock_job_${Math.random().toString(36).substring(7)}`;
//       mockJobs.set(jobId, { status: 'processing', startTime: Date.now() });
//       return { job_id: jobId, status: 'processing' };
//     }
//     throw error;
//   }
// }

// /**
//  * Get job status
//  */
// export async function getJobStatus(jobId: string): Promise<JobStatusResponse> {
//   if (jobId.startsWith('mock_job_')) {
//     const job = mockJobs.get(jobId);
//     if (!job) throw new Error('Job not found');
    
//     // Simulate processing time (e.g., 10 seconds)
//     const elapsed = Date.now() - job.startTime;
//     if (elapsed > 10000) {
//       return { job_id: jobId, status: 'completed', created_at: new Date(job.startTime).toISOString() };
//     }
//     return { job_id: jobId, status: 'processing', created_at: new Date(job.startTime).toISOString() };
//   }

//   const response = await api.get<JobStatusResponse>(`/status/${jobId}`);
//   return response.data;
// }

// /**
//  * Get video result URL
//  */
// export function getResultUrl(jobId: string): string {
//   if (jobId.startsWith('mock_job_')) {
//     // Return a sample video URL for the mock
//     return 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
//   }
//   return `${API_BASE_URL}/result/${jobId}`;
// }

// export default api;

// Old Code (commented out): ----------------------------------------
