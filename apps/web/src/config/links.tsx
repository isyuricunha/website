import {
  FlameIcon,
  CalendarIcon,
  CodeIcon,
  MessageCircleIcon,
  MonitorIcon,
  MusicIcon,
  PencilIcon,
  SparklesIcon,
  UserCircleIcon
} from 'lucide-react'

export const HEADER_LINKS = [
  {
    icon: <FlameIcon className='size-3.5' />,
    href: '/projects',
    key: 'projects'
  },
  {
    icon: <PencilIcon className='size-3.5' />,
    href: '/blog',
    key: 'blog'
  },
  {
    icon: <UserCircleIcon className='size-3.5' />,
    href: '/about',
    key: 'about'
  },
  {
    icon: <CodeIcon className='size-3.5' />,
    href: '/snippet',
    key: 'snippets'
  },
  {
    icon: <MessageCircleIcon className='size-3.5' />,
    href: '/guestbook',
    key: 'guestbook'
  },
  {
    icon: <CalendarIcon className='size-3.5' />,
    href: '/now',
    key: 'now'
  },
  {
    icon: <MonitorIcon className='size-3.5' />,
    href: '/uses',
    key: 'uses'
  },
  {
    icon: <MusicIcon className='size-3.5' />,
    href: '/music',
    key: 'music'
  },
  {
    icon: <SparklesIcon className='size-3.5' />,
    href: '/recap',
    key: 'recap'
  }
] as const
