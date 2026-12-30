'use client';

import RouteError, { type BoundaryProps } from '../error';

export default function ProjectsError(props: BoundaryProps) {
  return <RouteError {...props} section="projects" />;
}
