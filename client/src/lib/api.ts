import { apiRequest } from "./queryClient";
import type {
  User,
  InsertUser,
  WorkExperience,
  InsertWorkExperience,
  Education,
  InsertEducation,
  Skill,
  InsertSkill,
  Company,
  InsertCompany,
  Job,
  InsertJob,
  Post,
  InsertPost,
  Connection,
  InsertConnection,
  JobApplication,
  InsertJobApplication,
  UserWithDetails,
  JobWithCompany,
  PostWithAuthor,
} from "@shared/schema";

// Auth
export async function register(data: InsertUser): Promise<User> {
  return apiRequest("POST", "/api/auth/register", data);
}

export async function login(username: string, password: string): Promise<User> {
  return apiRequest("POST", "/api/auth/login", { username, password });
}

export async function logout(): Promise<void> {
  return apiRequest("POST", "/api/auth/logout");
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    return await apiRequest("GET", "/api/auth/me");
  } catch {
    return null;
  }
}

// Users
export async function getUser(id: string): Promise<UserWithDetails> {
  return apiRequest("GET", `/api/users/${id}`);
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  return apiRequest("PATCH", `/api/users/${id}`, data);
}

export async function searchUsers(query: string): Promise<User[]> {
  return apiRequest("GET", `/api/users/search?q=${encodeURIComponent(query)}`);
}

// Work Experience
export async function addWorkExperience(data: InsertWorkExperience): Promise<WorkExperience> {
  return apiRequest("POST", "/api/experience", data);
}

export async function updateWorkExperience(id: string, data: Partial<WorkExperience>): Promise<WorkExperience> {
  return apiRequest("PATCH", `/api/experience/${id}`, data);
}

export async function deleteWorkExperience(id: string): Promise<void> {
  return apiRequest("DELETE", `/api/experience/${id}`);
}

// Education
export async function addEducation(data: InsertEducation): Promise<Education> {
  return apiRequest("POST", "/api/education", data);
}

export async function updateEducation(id: string, data: Partial<Education>): Promise<Education> {
  return apiRequest("PATCH", `/api/education/${id}`, data);
}

export async function deleteEducation(id: string): Promise<void> {
  return apiRequest("DELETE", `/api/education/${id}`);
}

// Skills
export async function addSkill(data: InsertSkill): Promise<Skill> {
  return apiRequest("POST", "/api/skills", data);
}

export async function deleteSkill(id: string): Promise<void> {
  return apiRequest("DELETE", `/api/skills/${id}`);
}

export async function endorseSkill(skillId: string): Promise<void> {
  return apiRequest("POST", `/api/skills/${skillId}/endorse`);
}

// Connections
export async function getConnections(userId: string): Promise<{ connections: Connection[]; users: User[] }> {
  return apiRequest("GET", `/api/connections/${userId}`);
}

export async function getPendingConnections(): Promise<{ connections: Connection[]; users: User[] }> {
  return apiRequest("GET", "/api/connections/pending");
}

export async function sendConnectionRequest(receiverId: string): Promise<Connection> {
  return apiRequest("POST", "/api/connections", { receiverId });
}

export async function acceptConnection(connectionId: string): Promise<Connection> {
  return apiRequest("POST", `/api/connections/${connectionId}/accept`);
}

export async function declineConnection(connectionId: string): Promise<void> {
  return apiRequest("POST", `/api/connections/${connectionId}/decline`);
}

// Companies
export async function getCompanies(): Promise<Company[]> {
  return apiRequest("GET", "/api/companies");
}

export async function getCompany(id: string): Promise<Company & { employees?: User[]; jobs?: Job[] }> {
  return apiRequest("GET", `/api/companies/${id}`);
}

export async function createCompany(data: InsertCompany): Promise<Company> {
  return apiRequest("POST", "/api/companies", data);
}

export async function searchCompanies(query: string): Promise<Company[]> {
  return apiRequest("GET", `/api/companies/search?q=${encodeURIComponent(query)}`);
}

// Jobs
export async function getJobs(filters?: { location?: string; type?: string; experienceLevel?: string }): Promise<JobWithCompany[]> {
  const params = new URLSearchParams();
  if (filters?.location) params.append('location', filters.location);
  if (filters?.type) params.append('type', filters.type);
  if (filters?.experienceLevel) params.append('experienceLevel', filters.experienceLevel);
  return apiRequest("GET", `/api/jobs?${params.toString()}`);
}

export async function getJob(id: string): Promise<JobWithCompany> {
  return apiRequest("GET", `/api/jobs/${id}`);
}

export async function createJob(data: InsertJob): Promise<Job> {
  return apiRequest("POST", "/api/jobs", data);
}

export async function searchJobs(query: string): Promise<JobWithCompany[]> {
  return apiRequest("GET", `/api/jobs/search?q=${encodeURIComponent(query)}`);
}

export async function applyToJob(jobId: string, coverLetter?: string): Promise<JobApplication> {
  return apiRequest("POST", `/api/jobs/${jobId}/apply`, { coverLetter });
}

export async function getMyApplications(): Promise<(JobApplication & { job?: JobWithCompany })[]> {
  return apiRequest("GET", "/api/applications");
}

// Posts
export async function getFeed(): Promise<PostWithAuthor[]> {
  return apiRequest("GET", "/api/feed");
}

export async function getUserPosts(userId: string): Promise<PostWithAuthor[]> {
  return apiRequest("GET", `/api/users/${userId}/posts`);
}

export async function createPost(data: InsertPost): Promise<Post> {
  return apiRequest("POST", "/api/posts", data);
}

export async function likePost(postId: string): Promise<void> {
  return apiRequest("POST", `/api/posts/${postId}/like`);
}

export async function unlikePost(postId: string): Promise<void> {
  return apiRequest("DELETE", `/api/posts/${postId}/like`);
}

// Search
export async function globalSearch(query: string): Promise<{
  users: User[];
  companies: Company[];
  jobs: JobWithCompany[];
}> {
  return apiRequest("GET", `/api/search?q=${encodeURIComponent(query)}`);
}
