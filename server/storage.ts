import {
  type User, type InsertUser,
  type WorkExperience, type InsertWorkExperience,
  type Education, type InsertEducation,
  type Skill, type InsertSkill,
  type Endorsement, type InsertEndorsement,
  type Connection, type InsertConnection,
  type Company, type InsertCompany,
  type Job, type InsertJob,
  type JobApplication, type InsertJobApplication,
  type Post, type InsertPost,
  type PostLike, type InsertPostLike,
  type Comment, type InsertComment,
  type UserWithDetails, type JobWithCompany, type PostWithAuthor,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByUsernameWithPassword(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getUserWithDetails(id: string): Promise<UserWithDetails | undefined>;
  searchUsers(query: string): Promise<User[]>;
  getSuggestedUsers(excludeId?: string): Promise<User[]>;

  // Work Experience
  getWorkExperiences(userId: string): Promise<WorkExperience[]>;
  addWorkExperience(exp: InsertWorkExperience): Promise<WorkExperience>;
  updateWorkExperience(id: string, data: Partial<WorkExperience>): Promise<WorkExperience | undefined>;
  deleteWorkExperience(id: string): Promise<void>;

  // Education
  getEducations(userId: string): Promise<Education[]>;
  addEducation(edu: InsertEducation): Promise<Education>;
  updateEducation(id: string, data: Partial<Education>): Promise<Education | undefined>;
  deleteEducation(id: string): Promise<void>;

  // Skills
  getSkills(userId: string): Promise<Skill[]>;
  addSkill(skill: InsertSkill): Promise<Skill>;
  deleteSkill(id: string): Promise<void>;
  endorseSkill(skillId: string, endorserId: string): Promise<void>;

  // Connections
  getConnections(userId: string): Promise<{ connections: Connection[]; users: User[] }>;
  getPendingConnections(userId: string): Promise<{ connections: Connection[]; users: User[] }>;
  sendConnectionRequest(senderId: string, receiverId: string): Promise<Connection>;
  acceptConnection(connectionId: string): Promise<Connection | undefined>;
  declineConnection(connectionId: string): Promise<void>;
  getConnectionStatus(userId1: string, userId2: string): Promise<'none' | 'pending' | 'connected' | 'received'>;

  // Companies
  getCompanies(): Promise<Company[]>;
  getCompany(id: string): Promise<(Company & { employees?: User[]; jobs?: Job[] }) | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  searchCompanies(query: string): Promise<Company[]>;

  // Jobs
  getJobs(filters?: { location?: string; type?: string; experienceLevel?: string }): Promise<JobWithCompany[]>;
  getJob(id: string): Promise<JobWithCompany | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  searchJobs(query: string): Promise<JobWithCompany[]>;
  applyToJob(jobId: string, userId: string, coverLetter?: string): Promise<JobApplication>;
  getUserApplications(userId: string): Promise<JobApplication[]>;

  // Posts
  getFeed(userId?: string): Promise<PostWithAuthor[]>;
  getUserPosts(userId: string): Promise<PostWithAuthor[]>;
  createPost(post: InsertPost): Promise<Post>;
  likePost(postId: string, userId: string): Promise<void>;
  unlikePost(postId: string, userId: string): Promise<void>;
  isPostLiked(postId: string, userId: string): Promise<boolean>;

  // Search
  globalSearch(query: string): Promise<{ users: User[]; companies: Company[]; jobs: JobWithCompany[] }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private workExperiences: Map<string, WorkExperience> = new Map();
  private educations: Map<string, Education> = new Map();
  private skills: Map<string, Skill> = new Map();
  private endorsements: Map<string, Endorsement> = new Map();
  private connections: Map<string, Connection> = new Map();
  private companies: Map<string, Company> = new Map();
  private jobs: Map<string, Job> = new Map();
  private jobApplications: Map<string, JobApplication> = new Map();
  private posts: Map<string, Post> = new Map();
  private postLikes: Map<string, PostLike> = new Map();
  private comments: Map<string, Comment> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create sample users
    const users: User[] = [
      {
        id: 'user-1',
        username: 'johndoe',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        headline: 'Senior Software Engineer at TechCorp',
        bio: 'Passionate about building scalable applications and mentoring junior developers. 10+ years of experience in full-stack development.',
        location: 'San Francisco, CA',
        profilePhoto: null,
        coverPhoto: null,
      },
      {
        id: 'user-2',
        username: 'janesmith',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        headline: 'Product Manager at InnovateTech',
        bio: 'Product leader with a track record of launching successful products. Love working with cross-functional teams.',
        location: 'New York, NY',
        profilePhoto: null,
        coverPhoto: null,
      },
      {
        id: 'user-3',
        username: 'mikejohnson',
        password: 'password123',
        firstName: 'Mike',
        lastName: 'Johnson',
        headline: 'UX Designer at DesignStudio',
        bio: 'Creating beautiful and intuitive user experiences. Specialized in mobile and web design.',
        location: 'Austin, TX',
        profilePhoto: null,
        coverPhoto: null,
      },
      {
        id: 'user-4',
        username: 'sarahwilson',
        password: 'password123',
        firstName: 'Sarah',
        lastName: 'Wilson',
        headline: 'Data Scientist at DataFlow',
        bio: 'Machine learning enthusiast with expertise in NLP and computer vision.',
        location: 'Seattle, WA',
        profilePhoto: null,
        coverPhoto: null,
      },
      {
        id: 'user-5',
        username: 'davidlee',
        password: 'password123',
        firstName: 'David',
        lastName: 'Lee',
        headline: 'Marketing Director at GrowthCo',
        bio: 'Driving growth through innovative marketing strategies.',
        location: 'Los Angeles, CA',
        profilePhoto: null,
        coverPhoto: null,
      },
    ];

    users.forEach(user => this.users.set(user.id, user));

    // Create sample work experiences
    const experiences: WorkExperience[] = [
      {
        id: 'exp-1',
        userId: 'user-1',
        companyId: 'company-1',
        title: 'Senior Software Engineer',
        companyName: 'TechCorp',
        location: 'San Francisco, CA',
        startDate: '2020-01',
        endDate: null,
        current: true,
        description: 'Leading the development of microservices architecture. Mentoring a team of 5 engineers.',
      },
      {
        id: 'exp-2',
        userId: 'user-1',
        companyId: null,
        title: 'Software Engineer',
        companyName: 'StartupXYZ',
        location: 'San Francisco, CA',
        startDate: '2017-06',
        endDate: '2019-12',
        current: false,
        description: 'Built and maintained full-stack applications using React and Node.js.',
      },
      {
        id: 'exp-3',
        userId: 'user-2',
        companyId: 'company-2',
        title: 'Product Manager',
        companyName: 'InnovateTech',
        location: 'New York, NY',
        startDate: '2019-03',
        endDate: null,
        current: true,
        description: 'Managing product roadmap for enterprise SaaS platform.',
      },
    ];

    experiences.forEach(exp => this.workExperiences.set(exp.id, exp));

    // Create sample education
    const educations: Education[] = [
      {
        id: 'edu-1',
        userId: 'user-1',
        school: 'Stanford University',
        degree: "Bachelor's",
        field: 'Computer Science',
        startYear: '2013',
        endYear: '2017',
        description: null,
      },
      {
        id: 'edu-2',
        userId: 'user-2',
        school: 'Harvard Business School',
        degree: 'MBA',
        field: 'Business Administration',
        startYear: '2016',
        endYear: '2018',
        description: null,
      },
    ];

    educations.forEach(edu => this.educations.set(edu.id, edu));

    // Create sample skills
    const skills: Skill[] = [
      { id: 'skill-1', userId: 'user-1', name: 'JavaScript', endorsementCount: '15' },
      { id: 'skill-2', userId: 'user-1', name: 'TypeScript', endorsementCount: '12' },
      { id: 'skill-3', userId: 'user-1', name: 'React', endorsementCount: '18' },
      { id: 'skill-4', userId: 'user-1', name: 'Node.js', endorsementCount: '10' },
      { id: 'skill-5', userId: 'user-2', name: 'Product Strategy', endorsementCount: '8' },
      { id: 'skill-6', userId: 'user-2', name: 'Agile', endorsementCount: '6' },
      { id: 'skill-7', userId: 'user-3', name: 'Figma', endorsementCount: '20' },
      { id: 'skill-8', userId: 'user-3', name: 'UI/UX Design', endorsementCount: '15' },
    ];

    skills.forEach(skill => this.skills.set(skill.id, skill));

    // Create sample companies
    const companies: Company[] = [
      {
        id: 'company-1',
        name: 'TechCorp',
        description: 'Leading technology company building innovative solutions for enterprise clients.',
        industry: 'Technology',
        size: '1,001-5,000 employees',
        location: 'San Francisco, CA',
        website: 'https://techcorp.example.com',
        logo: null,
        coverPhoto: null,
        founderId: 'user-1',
      },
      {
        id: 'company-2',
        name: 'InnovateTech',
        description: 'Revolutionizing the way businesses operate with cutting-edge SaaS solutions.',
        industry: 'Software',
        size: '201-500 employees',
        location: 'New York, NY',
        website: 'https://innovatetech.example.com',
        logo: null,
        coverPhoto: null,
        founderId: 'user-2',
      },
      {
        id: 'company-3',
        name: 'DesignStudio',
        description: 'Award-winning design agency creating memorable brand experiences.',
        industry: 'Design',
        size: '51-200 employees',
        location: 'Austin, TX',
        website: 'https://designstudio.example.com',
        logo: null,
        coverPhoto: null,
        founderId: 'user-3',
      },
      {
        id: 'company-4',
        name: 'DataFlow',
        description: 'AI-powered data analytics platform helping businesses make smarter decisions.',
        industry: 'Artificial Intelligence',
        size: '101-500 employees',
        location: 'Seattle, WA',
        website: 'https://dataflow.example.com',
        logo: null,
        coverPhoto: null,
        founderId: 'user-4',
      },
    ];

    companies.forEach(company => this.companies.set(company.id, company));

    // Create sample jobs
    const jobs: Job[] = [
      {
        id: 'job-1',
        companyId: 'company-1',
        title: 'Senior Frontend Engineer',
        description: 'We are looking for an experienced frontend engineer to join our team. You will be working on our flagship product, building scalable and performant web applications.',
        location: 'San Francisco, CA',
        type: 'Full-time',
        experienceLevel: 'Senior',
        salary: '$150,000 - $200,000',
        requirements: '5+ years of experience with React, TypeScript, and modern frontend tooling.',
        postedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        active: true,
      },
      {
        id: 'job-2',
        companyId: 'company-1',
        title: 'Backend Engineer',
        description: 'Join our backend team to build robust APIs and microservices that power our platform.',
        location: 'Remote',
        type: 'Full-time',
        experienceLevel: 'Mid',
        salary: '$120,000 - $160,000',
        requirements: '3+ years of experience with Node.js, PostgreSQL, and cloud infrastructure.',
        postedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        active: true,
      },
      {
        id: 'job-3',
        companyId: 'company-2',
        title: 'Product Manager',
        description: 'Lead product development for our enterprise platform, working closely with engineering and design teams.',
        location: 'New York, NY',
        type: 'Full-time',
        experienceLevel: 'Senior',
        salary: '$130,000 - $180,000',
        requirements: '5+ years of product management experience in B2B SaaS.',
        postedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        active: true,
      },
      {
        id: 'job-4',
        companyId: 'company-3',
        title: 'UX Designer',
        description: 'Create beautiful and intuitive user experiences for our clients\' products.',
        location: 'Austin, TX',
        type: 'Full-time',
        experienceLevel: 'Mid',
        salary: '$90,000 - $130,000',
        requirements: '3+ years of UX design experience with strong portfolio.',
        postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        active: true,
      },
      {
        id: 'job-5',
        companyId: 'company-4',
        title: 'Machine Learning Engineer',
        description: 'Build and deploy ML models that power our analytics platform.',
        location: 'Seattle, WA',
        type: 'Full-time',
        experienceLevel: 'Senior',
        salary: '$160,000 - $220,000',
        requirements: 'PhD or MS in ML/AI with 3+ years of industry experience.',
        postedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        active: true,
      },
      {
        id: 'job-6',
        companyId: 'company-4',
        title: 'Data Engineering Intern',
        description: 'Join our data team for a summer internship building data pipelines.',
        location: 'Seattle, WA',
        type: 'Internship',
        experienceLevel: 'Entry',
        salary: '$40/hour',
        requirements: 'Currently pursuing BS/MS in Computer Science or related field.',
        postedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        active: true,
      },
    ];

    jobs.forEach(job => this.jobs.set(job.id, job));

    // Create sample posts
    const posts: Post[] = [
      {
        id: 'post-1',
        authorId: 'user-1',
        content: 'Excited to share that I just completed my AWS Solutions Architect certification! The journey was challenging but incredibly rewarding. Happy to answer any questions for those considering the same path.',
        imageUrl: null,
        likeCount: '24',
        commentCount: '8',
        postedDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'post-2',
        authorId: 'user-2',
        content: 'Great article on the future of product management in the AI era. The role is evolving rapidly, and we need to adapt our skills accordingly. What do you think will be the most important skill for PMs in 2025?',
        imageUrl: null,
        likeCount: '45',
        commentCount: '12',
        postedDate: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'post-3',
        authorId: 'user-3',
        content: 'Just wrapped up a design system project for a major fintech client. The impact of a consistent design language on user experience cannot be overstated. Design systems are not just about aesthetics - they\'re about efficiency and scalability.',
        imageUrl: null,
        likeCount: '67',
        commentCount: '15',
        postedDate: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'post-4',
        authorId: 'user-4',
        content: 'We just published our research paper on using transformer models for time series forecasting. Really proud of the team\'s work! Link in comments.',
        imageUrl: null,
        likeCount: '89',
        commentCount: '23',
        postedDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'post-5',
        authorId: 'user-5',
        content: 'Looking for talented marketers to join our growing team at GrowthCo! We\'re building something special and need creative minds who love data-driven marketing. DM me if interested!',
        imageUrl: null,
        likeCount: '32',
        commentCount: '18',
        postedDate: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      },
    ];

    posts.forEach(post => this.posts.set(post.id, post));

    // Create some connections
    const connections: Connection[] = [
      { id: 'conn-1', senderId: 'user-1', receiverId: 'user-2', status: 'accepted' },
      { id: 'conn-2', senderId: 'user-1', receiverId: 'user-3', status: 'accepted' },
      { id: 'conn-3', senderId: 'user-2', receiverId: 'user-4', status: 'accepted' },
      { id: 'conn-4', senderId: 'user-3', receiverId: 'user-4', status: 'pending' },
    ];

    connections.forEach(conn => this.connections.set(conn.id, conn));
  }

  // Helper to sanitize user (remove password)
  private sanitizeUser(user: User): Omit<User, 'password'> & { password?: never } {
    const { password, ...sanitized } = user;
    return sanitized as Omit<User, 'password'> & { password?: never };
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const user = this.users.get(id);
    return user ? this.sanitizeUser(user) as User : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByUsernameWithPassword(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return this.sanitizeUser(user) as User;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    // Don't allow password updates through this method
    const { password, ...safeData } = data;
    const updated = { ...user, ...safeData };
    this.users.set(id, updated);
    return this.sanitizeUser(updated) as User;
  }

  async getUserWithDetails(id: string): Promise<UserWithDetails | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const workExperiences = await this.getWorkExperiences(id);
    const educations = await this.getEducations(id);
    const skills = await this.getSkills(id);
    const connectionCount = Array.from(this.connections.values()).filter(
      c => c.status === 'accepted' && (c.senderId === id || c.receiverId === id)
    ).length;

    return { ...this.sanitizeUser(user), workExperiences, educations, skills, connectionCount };
  }

  async searchUsers(query: string): Promise<User[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.users.values())
      .filter(user =>
        user.firstName?.toLowerCase().includes(lowerQuery) ||
        user.lastName?.toLowerCase().includes(lowerQuery) ||
        user.headline?.toLowerCase().includes(lowerQuery) ||
        user.username.toLowerCase().includes(lowerQuery)
      )
      .map(user => this.sanitizeUser(user) as User);
  }

  async getSuggestedUsers(excludeId?: string): Promise<User[]> {
    return Array.from(this.users.values())
      .filter(user => user.id !== excludeId)
      .slice(0, 10)
      .map(user => this.sanitizeUser(user) as User);
  }

  // Work Experience
  async getWorkExperiences(userId: string): Promise<WorkExperience[]> {
    return Array.from(this.workExperiences.values()).filter(exp => exp.userId === userId);
  }

  async addWorkExperience(exp: InsertWorkExperience): Promise<WorkExperience> {
    const id = randomUUID();
    const workExp: WorkExperience = { ...exp, id };
    this.workExperiences.set(id, workExp);
    return workExp;
  }

  async updateWorkExperience(id: string, data: Partial<WorkExperience>): Promise<WorkExperience | undefined> {
    const exp = this.workExperiences.get(id);
    if (!exp) return undefined;
    const updated = { ...exp, ...data };
    this.workExperiences.set(id, updated);
    return updated;
  }

  async deleteWorkExperience(id: string): Promise<void> {
    this.workExperiences.delete(id);
  }

  // Education
  async getEducations(userId: string): Promise<Education[]> {
    return Array.from(this.educations.values()).filter(edu => edu.userId === userId);
  }

  async addEducation(edu: InsertEducation): Promise<Education> {
    const id = randomUUID();
    const education: Education = { ...edu, id };
    this.educations.set(id, education);
    return education;
  }

  async updateEducation(id: string, data: Partial<Education>): Promise<Education | undefined> {
    const edu = this.educations.get(id);
    if (!edu) return undefined;
    const updated = { ...edu, ...data };
    this.educations.set(id, updated);
    return updated;
  }

  async deleteEducation(id: string): Promise<void> {
    this.educations.delete(id);
  }

  // Skills
  async getSkills(userId: string): Promise<Skill[]> {
    return Array.from(this.skills.values()).filter(skill => skill.userId === userId);
  }

  async addSkill(skill: InsertSkill): Promise<Skill> {
    const id = randomUUID();
    const newSkill: Skill = { ...skill, id, endorsementCount: '0' };
    this.skills.set(id, newSkill);
    return newSkill;
  }

  async deleteSkill(id: string): Promise<void> {
    this.skills.delete(id);
  }

  async endorseSkill(skillId: string, endorserId: string): Promise<void> {
    const skill = this.skills.get(skillId);
    if (!skill) return;

    // Check if already endorsed
    const existingEndorsement = Array.from(this.endorsements.values()).find(
      e => e.skillId === skillId && e.endorserId === endorserId
    );
    if (existingEndorsement) return;

    const endorsement: Endorsement = {
      id: randomUUID(),
      skillId,
      endorserId,
      endorsedUserId: skill.userId,
    };
    this.endorsements.set(endorsement.id, endorsement);

    const count = parseInt(skill.endorsementCount || '0') + 1;
    skill.endorsementCount = count.toString();
    this.skills.set(skillId, skill);
  }

  // Connections
  async getConnections(userId: string): Promise<{ connections: Connection[]; users: User[] }> {
    const connections = Array.from(this.connections.values()).filter(
      c => c.status === 'accepted' && (c.senderId === userId || c.receiverId === userId)
    );
    
    const userIds = connections.map(c => c.senderId === userId ? c.receiverId : c.senderId);
    const users = userIds
      .map(id => this.users.get(id))
      .filter(Boolean)
      .map(user => this.sanitizeUser(user!) as User);

    return { connections, users };
  }

  async getPendingConnections(userId: string): Promise<{ connections: Connection[]; users: User[] }> {
    const connections = Array.from(this.connections.values()).filter(
      c => c.status === 'pending' && c.receiverId === userId
    );
    
    const users = connections
      .map(c => this.users.get(c.senderId))
      .filter(Boolean)
      .map(user => this.sanitizeUser(user!) as User);

    return { connections, users };
  }

  async sendConnectionRequest(senderId: string, receiverId: string): Promise<Connection> {
    const id = randomUUID();
    const connection: Connection = { id, senderId, receiverId, status: 'pending' };
    this.connections.set(id, connection);
    return connection;
  }

  async acceptConnection(connectionId: string): Promise<Connection | undefined> {
    const connection = this.connections.get(connectionId);
    if (!connection) return undefined;
    connection.status = 'accepted';
    this.connections.set(connectionId, connection);
    return connection;
  }

  async declineConnection(connectionId: string): Promise<void> {
    this.connections.delete(connectionId);
  }

  async getConnectionStatus(userId1: string, userId2: string): Promise<'none' | 'pending' | 'connected' | 'received'> {
    const connection = Array.from(this.connections.values()).find(
      c => (c.senderId === userId1 && c.receiverId === userId2) ||
           (c.senderId === userId2 && c.receiverId === userId1)
    );
    
    if (!connection) return 'none';
    if (connection.status === 'accepted') return 'connected';
    if (connection.senderId === userId1) return 'pending';
    return 'received';
  }

  // Companies
  async getCompanies(): Promise<Company[]> {
    return Array.from(this.companies.values());
  }

  async getCompany(id: string): Promise<(Company & { employees?: User[]; jobs?: Job[] }) | undefined> {
    const company = this.companies.get(id);
    if (!company) return undefined;

    const employees = Array.from(this.workExperiences.values())
      .filter(exp => exp.companyId === id && exp.current)
      .map(exp => this.users.get(exp.userId))
      .filter(Boolean)
      .map(user => this.sanitizeUser(user!) as User);

    const jobs = Array.from(this.jobs.values()).filter(job => job.companyId === id && job.active);

    return { ...company, employees, jobs };
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const id = randomUUID();
    const newCompany: Company = { ...company, id };
    this.companies.set(id, newCompany);
    return newCompany;
  }

  async searchCompanies(query: string): Promise<Company[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.companies.values()).filter(company =>
      company.name.toLowerCase().includes(lowerQuery) ||
      company.industry?.toLowerCase().includes(lowerQuery)
    );
  }

  // Jobs
  async getJobs(filters?: { location?: string; type?: string; experienceLevel?: string }): Promise<JobWithCompany[]> {
    let jobs = Array.from(this.jobs.values()).filter(job => job.active);

    if (filters?.location) {
      jobs = jobs.filter(job => job.location?.toLowerCase().includes(filters.location!.toLowerCase()));
    }
    if (filters?.type && filters.type !== 'all') {
      jobs = jobs.filter(job => job.type?.toLowerCase() === filters.type!.toLowerCase());
    }
    if (filters?.experienceLevel && filters.experienceLevel !== 'all') {
      jobs = jobs.filter(job => job.experienceLevel?.toLowerCase() === filters.experienceLevel!.toLowerCase());
    }

    return jobs.map(job => ({
      ...job,
      company: this.companies.get(job.companyId),
    }));
  }

  async getJob(id: string): Promise<JobWithCompany | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    return { ...job, company: this.companies.get(job.companyId) };
  }

  async createJob(job: InsertJob): Promise<Job> {
    const id = randomUUID();
    const newJob: Job = { ...job, id };
    this.jobs.set(id, newJob);
    return newJob;
  }

  async searchJobs(query: string): Promise<JobWithCompany[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.jobs.values())
      .filter(job => job.active && (
        job.title.toLowerCase().includes(lowerQuery) ||
        job.description?.toLowerCase().includes(lowerQuery) ||
        this.companies.get(job.companyId)?.name.toLowerCase().includes(lowerQuery)
      ))
      .map(job => ({ ...job, company: this.companies.get(job.companyId) }));
  }

  async applyToJob(jobId: string, userId: string, coverLetter?: string): Promise<JobApplication> {
    const id = randomUUID();
    const application: JobApplication = {
      id,
      jobId,
      userId,
      status: 'applied',
      appliedDate: new Date().toISOString(),
      coverLetter: coverLetter || null,
    };
    this.jobApplications.set(id, application);
    return application;
  }

  async getUserApplications(userId: string): Promise<JobApplication[]> {
    return Array.from(this.jobApplications.values()).filter(app => app.userId === userId);
  }

  // Posts
  async getFeed(userId?: string): Promise<PostWithAuthor[]> {
    const posts = Array.from(this.posts.values())
      .sort((a, b) => new Date(b.postedDate || 0).getTime() - new Date(a.postedDate || 0).getTime());

    return Promise.all(posts.map(async post => {
      const author = this.users.get(post.authorId);
      const liked = userId ? await this.isPostLiked(post.id, userId) : false;
      return { ...post, author: author ? this.sanitizeUser(author) : undefined, liked };
    }));
  }

  async getUserPosts(userId: string): Promise<PostWithAuthor[]> {
    const posts = Array.from(this.posts.values())
      .filter(post => post.authorId === userId)
      .sort((a, b) => new Date(b.postedDate || 0).getTime() - new Date(a.postedDate || 0).getTime());

    return posts.map(post => {
      const author = this.users.get(post.authorId);
      return {
        ...post,
        author: author ? this.sanitizeUser(author) : undefined,
        liked: false,
      };
    });
  }

  async createPost(post: InsertPost): Promise<Post> {
    const id = randomUUID();
    const newPost: Post = { 
      ...post, 
      id,
      likeCount: '0',
      commentCount: '0',
      postedDate: post.postedDate || new Date().toISOString(),
    };
    this.posts.set(id, newPost);
    return newPost;
  }

  async likePost(postId: string, userId: string): Promise<void> {
    const existing = Array.from(this.postLikes.values()).find(
      like => like.postId === postId && like.userId === userId
    );
    if (existing) return;

    const like: PostLike = { id: randomUUID(), postId, userId };
    this.postLikes.set(like.id, like);

    const post = this.posts.get(postId);
    if (post) {
      post.likeCount = (parseInt(post.likeCount || '0') + 1).toString();
      this.posts.set(postId, post);
    }
  }

  async unlikePost(postId: string, userId: string): Promise<void> {
    const like = Array.from(this.postLikes.values()).find(
      l => l.postId === postId && l.userId === userId
    );
    if (like) {
      this.postLikes.delete(like.id);
      const post = this.posts.get(postId);
      if (post) {
        post.likeCount = Math.max(0, parseInt(post.likeCount || '0') - 1).toString();
        this.posts.set(postId, post);
      }
    }
  }

  async isPostLiked(postId: string, userId: string): Promise<boolean> {
    return Array.from(this.postLikes.values()).some(
      like => like.postId === postId && like.userId === userId
    );
  }

  // Search
  async globalSearch(query: string): Promise<{ users: User[]; companies: Company[]; jobs: JobWithCompany[] }> {
    const [users, companies, jobs] = await Promise.all([
      this.searchUsers(query),
      this.searchCompanies(query),
      this.searchJobs(query),
    ]);
    return { users, companies, jobs };
  }
}

export const storage = new MemStorage();
