import { prisma } from '../config/database';
import { NotFoundError } from '../utils/errors';
import {
  CreateJobDescriptionInput,
  UpdateJobDescriptionInput,
} from '../validators/job-description.validator';

export interface JobDescriptionItem {
  id: string;
  title: string;
  company: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function createJobDescription(
  userId: string,
  input: CreateJobDescriptionInput
): Promise<JobDescriptionItem> {
  return prisma.jobDescription.create({
    data: {
      userId,
      title: input.title,
      company: input.company,
      description: input.description,
    },
  });
}

export async function listJobDescriptions(userId: string): Promise<JobDescriptionItem[]> {
  return prisma.jobDescription.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getJobDescription(
  userId: string,
  id: string
): Promise<JobDescriptionItem> {
  const jd = await prisma.jobDescription.findFirst({
    where: { id, userId },
  });
  if (!jd) {
    throw new NotFoundError('Job description not found');
  }
  return jd;
}

export async function updateJobDescription(
  userId: string,
  id: string,
  input: UpdateJobDescriptionInput
): Promise<JobDescriptionItem> {
  await getJobDescription(userId, id);
  return prisma.jobDescription.update({
    where: { id },
    data: input,
  });
}

export async function deleteJobDescription(userId: string, id: string): Promise<void> {
  await getJobDescription(userId, id);
  await prisma.jobDescription.delete({ where: { id } });
}

export async function replaceJobDescription(
  userId: string,
  id: string,
  input: CreateJobDescriptionInput
): Promise<JobDescriptionItem> {
  await getJobDescription(userId, id);
  return prisma.jobDescription.update({
    where: { id },
    data: {
      title: input.title,
      company: input.company,
      description: input.description,
    },
  });
}
