import { FC } from 'react'
import { useTimeAgo } from '../../../hooks/useTimeAgo'

interface CommentProps {
  createdAt: string
}

export const UserTimestamp: FC<CommentProps> = ({ createdAt }) => {
  const timeAgo = useTimeAgo(createdAt)

  return (
    <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()}>
      {timeAgo}
    </time>
  )
}
