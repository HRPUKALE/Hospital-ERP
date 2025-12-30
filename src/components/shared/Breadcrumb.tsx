import { useLocation, Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

interface BreadcrumbItem {
  label: string
  path?: string
}

export function Breadcrumb() {
  const location = useLocation()
  const paths = location.pathname.split('/').filter(Boolean)

  const items: BreadcrumbItem[] = [
    { label: 'Home', path: '/dashboard' },
    ...paths.map((path, index) => ({
      label: path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' '),
      path: index === paths.length - 1 ? undefined : `/${paths.slice(0, index + 1).join('/')}`,
    })),
  ]

  return (
    <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      {items.map((item, index) => (
        <div key={item.label} className="flex items-center gap-2">
          {index === 0 ? (
            <Link to={item.path || '#'} className="hover:text-foreground">
              <Home className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <ChevronRight className="h-4 w-4" />
              {item.path ? (
                <Link to={item.path} className="hover:text-foreground">
                  {item.label}
                </Link>
              ) : (
                <span className="text-foreground font-medium">{item.label}</span>
              )}
            </>
          )}
        </div>
      ))}
    </nav>
  )
}

