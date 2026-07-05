export type JobRecord = {
  jobId: string;
  workspaceId: string;
  projectId: string;
  type: string;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
  progress: number;
  targetType: string;
  targetId: string;
  generationRunId: string;
};

export class MemoryJobRepository {
  private jobs = new Map<string, JobRecord>();

  get size() {
    return this.jobs.size;
  }

  create(input: Omit<JobRecord, 'jobId'>): JobRecord {
    const job = { jobId: `job_${this.jobs.size + 1}`, ...input };
    this.jobs.set(job.jobId, job);
    return job;
  }

  find(jobId: string): JobRecord | null {
    return this.jobs.get(jobId) ?? null;
  }
}
