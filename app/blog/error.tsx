'use client';

import RouteError, { type BoundaryProps } from '../error';

export default function BlogError(props: BoundaryProps) {
  return <RouteError {...props} section="blog" />;
}
