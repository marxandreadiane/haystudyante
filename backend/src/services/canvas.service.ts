import axios, { AxiosInstance } from 'axios';
import { CanvasAssignment, CanvasCourse } from '../types/canvas.types';
import config from '../config';

class CanvasService {
  private axiosInstance: AxiosInstance;

  constructor(userToken?: string) {
    this.axiosInstance = axios.create({
      baseURL: config.canvasApiUrl,
      headers: {
        Authorization: `Bearer ${userToken || config.canvasApiToken}`,
      },
    });
  }

  /**
   * Fetch all courses for the authenticated user
   */
  async getCourses(): Promise<CanvasCourse[]> {
    try {
      const response = await this.axiosInstance.get<CanvasCourse[]>('/courses', {
        params: {
          enrollment_state: 'active',
          per_page: 100,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching Canvas courses:', error);
      throw new Error('Failed to fetch courses from Canvas');
    }
  }

  /**
   * Fetch all assignments for a specific course
   */
  async getCourseAssignments(courseId: number): Promise<CanvasAssignment[]> {
    try {
      const response = await this.axiosInstance.get<CanvasAssignment[]>(
        `/courses/${courseId}/assignments`,
        {
          params: {
            per_page: 100,
            include: ['submission'],
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching assignments for course ${courseId}:`, error);
      throw new Error('Failed to fetch assignments from Canvas');
    }
  }

  /**
   * Fetch all assignments across all active courses
   */
  async getAllAssignments(): Promise<CanvasAssignment[]> {
    try {
      const courses = await this.getCourses();
      const assignmentsPromises = courses.map((course) =>
        this.getCourseAssignments(course.id)
      );

      const assignmentsArrays = await Promise.all(assignmentsPromises);
      return assignmentsArrays.flat();
    } catch (error) {
      console.error('Error fetching all Canvas assignments:', error);
      throw new Error('Failed to fetch all assignments from Canvas');
    }
  }

  /**
   * Sync Canvas assignments to the database
   */
  canvasStatusToTaskStatus(canvasStatus?: string): string {
    if (!canvasStatus) return 'NOT_STARTED';

    switch (canvasStatus) {
      case 'submitted':
      case 'graded':
        return 'SUBMITTED';
      case 'pending_review':
        return 'IN_PROGRESS';
      default:
        return 'NOT_STARTED';
    }
  }
}

export default CanvasService;
