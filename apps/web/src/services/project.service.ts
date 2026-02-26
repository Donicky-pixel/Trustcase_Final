// ============================================================
// TrustCase - ProjectService
// 對應: TrustCase_Architecture.md §5.2 Project Status
// 對應: TrustCase_API_Specification.md §7.1
//
// 狀態: draft → open → in_progress → completed
//                          ↕ dispute
// Phase 0: In-memory
// ============================================================

import { randomUUID } from 'crypto';
import {
  NotFoundError,
  ForbiddenError,
  StateConflictError,
  MissingParameterError,
  ValidationError,
  BusinessRuleError,
} from '../lib/errors';
import { AuditService } from './audit.service';

export interface Project {
  id: string;
  title: string;
  description: string;
  client_id: string;
  freelancer_id: string | null;
  status: 'draft' | 'open' | 'in_progress' | 'completed' | 'dispute' | 'cancelled';
  budget_min: number;
  budget_max: number;
  tech_stack: string[];
  spec_id: string | null;
  contract_id: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

const projects = new Map<string, Project>();

function genId(): string {
  return `proj_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

function now(): string {
  return new Date().toISOString();
}

export const ProjectService = {

  async create(
    userId: string,
    data: { title: string; description: string; budget_min?: number; budget_max?: number; tech_stack?: string[] }
  ): Promise<Project> {
    if (!data.title) throw new MissingParameterError('title');
    if (!data.description) throw new MissingParameterError('description');

    const project: Project = {
      id: genId(),
      title: data.title,
      description: data.description,
      client_id: userId,
      freelancer_id: null,
      status: 'draft',
      budget_min: data.budget_min || 0,
      budget_max: data.budget_max || 0,
      tech_stack: data.tech_stack || [],
      spec_id: null,
      contract_id: null,
      published_at: null,
      created_at: now(),
      updated_at: now(),
    };

    projects.set(project.id, project);

    await AuditService.logAction(project.id, userId, 'project_created', {
      title: project.title,
      budget_min: project.budget_min,
      budget_max: project.budget_max,
    });

    return project;
  },

  async getById(projectId: string, userId: string): Promise<Project> {
    const project = projects.get(projectId);
    if (!project) throw new NotFoundError('Project');

    // Public projects (open) visible to all; others only to participants
    if (project.status !== 'open') {
      if (project.client_id !== userId && project.freelancer_id !== userId) {
        throw new ForbiddenError('Only project participants can view this project');
      }
    }
    return project;
  },

  async list(
    userId: string,
    opts: { status?: string; role?: 'client' | 'freelancer'; limit?: number; cursor?: string } = {}
  ): Promise<{ data: Project[]; has_more: boolean; next_cursor?: string }> {
    let list = [...projects.values()];

    if (opts.role === 'client') {
      list = list.filter((p) => p.client_id === userId);
    } else if (opts.role === 'freelancer') {
      list = list.filter((p) => p.freelancer_id === userId);
    } else {
      // Show user's projects + open projects
      list = list.filter((p) => p.client_id === userId || p.freelancer_id === userId || p.status === 'open');
    }

    if (opts.status) {
      list = list.filter((p) => p.status === opts.status);
    }

    list.sort((a, b) => b.created_at.localeCompare(a.created_at));

    const limit = opts.limit || 20;
    let startIdx = 0;
    if (opts.cursor) {
      const idx = list.findIndex((p) => p.id === opts.cursor);
      if (idx >= 0) startIdx = idx + 1;
    }

    const page = list.slice(startIdx, startIdx + limit + 1);
    const hasMore = page.length > limit;
    if (hasMore) page.pop();

    return { data: page, has_more: hasMore, next_cursor: hasMore ? page[page.length - 1]?.id : undefined };
  },

  /**
   * 發布專案 (draft → open)
   *
   * 前置: status === 'draft', spec_json 已確認
   * 後置: status → 'open', published_at 設定
   */
  async publish(projectId: string, userId: string): Promise<Project> {
    const project = projects.get(projectId);
    if (!project) throw new NotFoundError('Project');
    if (project.client_id !== userId) {
      throw new ForbiddenError('Only the project client can publish');
    }
    if (project.status !== 'draft') {
      throw new StateConflictError(`Cannot publish project in '${project.status}' status`);
    }

    project.status = 'open';
    project.published_at = now();
    project.updated_at = now();
    projects.set(project.id, project);

    await AuditService.logAction(project.id, userId, 'project_published', {
      project_id: project.id,
    });

    return project;
  },

  /**
   * 指派接案者 + 進入 in_progress
   */
  async assignFreelancer(projectId: string, userId: string, freelancerId: string): Promise<Project> {
    const project = projects.get(projectId);
    if (!project) throw new NotFoundError('Project');
    if (project.client_id !== userId) throw new ForbiddenError('Only the client can assign freelancers');
    if (project.status !== 'open') throw new StateConflictError('Project must be open to assign');

    project.freelancer_id = freelancerId;
    project.status = 'in_progress';
    project.updated_at = now();
    projects.set(project.id, project);
    return project;
  },

  // Test helpers
  _getAll() { return [...projects.values()]; },
  _seed(proj: Project) { projects.set(proj.id, proj); },
  _clear() { projects.clear(); },
};
