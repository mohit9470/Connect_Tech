export type UserRole = "STUDENT" | "ADMIN";
export type AccountStatus = "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
export type VerificationStatus = "UNVERIFIED" | "VERIFIED";

export type ProficiencyLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

export type RequestStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED";

export type ReportReason = "SPAM" | "INAPPROPRIATE_BEHAVIOR" | "HARASSMENT" | "FAKE_SKILLS" | "OTHER";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  bio?: string;
  branch?: string;
  year?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  verificationStatus: VerificationStatus;
  createdAt: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface UserSkillItem {
  id: string;
  userId: string;
  skillId: string;
  proficiencyLevel: ProficiencyLevel;
  canTeach: boolean;
  skill: SkillItem;
}

export interface GuidanceRequestItem {
  id: string;
  senderId: string;
  receiverId: string;
  skillId: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
  sender?: UserProfile;
  receiver?: UserProfile;
  skill?: SkillItem;
}
