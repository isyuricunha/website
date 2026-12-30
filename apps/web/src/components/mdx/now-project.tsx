import type { ReactNode } from 'react'

import { getNowGithubProject } from '@/lib/now-github-projects'
import NowProjectCard from './now-project-card'

type NowProjectProps = {
  repo: string
  name?: string
  website?: string
  children?: ReactNode
}

// The document and its initial project metadata are rendered on deployment.
// Only the small locale-independent JSON document is regenerated at runtime.
const NowProject = async (props: NowProjectProps) => {
  const initialData = await getNowGithubProject(props.repo, 'build')

  return <NowProjectCard {...props} initialData={initialData} />
}

export default NowProject
