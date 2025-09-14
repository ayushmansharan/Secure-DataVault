"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { FileText, Image, Video, Music, Database, Eye, Download } from 'lucide-react'

const dataCategories = [
  {
    name: 'Personal Information',
    icon: FileText,
    items: 127,
    size: '2.3 MB',
    classification: 'PII',
    lastAccessed: '2024-01-15',
    progress: 85
  },
  {
    name: 'Financial Records',
    icon: Database,
    items: 45,
    size: '890 KB',
    classification: 'Sensitive',
    lastAccessed: '2024-01-14',
    progress: 72
  },
  {
    name: 'Media Files',
    icon: Image,
    items: 1250,
    size: '156 MB',
    classification: 'Personal',
    lastAccessed: '2024-01-16',
    progress: 94
  },
  {
    name: 'Communication Data',
    icon: Music,
    items: 430,
    size: '8.7 MB',
    classification: 'Private',
    lastAccessed: '2024-01-13',
    progress: 67
  }
]

const getClassificationColor = (classification: string) => {
  switch (classification) {
    case 'PII':
      return 'destructive'
    case 'Sensitive':
      return 'destructive'
    case 'Private':
      return 'secondary'
    default:
      return 'default'
  }
}

export function DataOverview() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
      {dataCategories.map((category) => {
        const Icon = category.icon
        return (
          <Card key={category.name}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Icon className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                </div>
                <Badge variant={getClassificationColor(category.classification)}>
                  {category.classification}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Items</p>
                  <p className="font-medium">{category.items.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Size</p>
                  <p className="font-medium">{category.size}</p>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Storage Usage</span>
                  <span className="font-medium">{category.progress}%</span>
                </div>
                <Progress value={category.progress} className="h-2" />
              </div>
              
              <div className="text-sm text-muted-foreground">
                Last accessed: {new Date(category.lastAccessed).toLocaleDateString()}
              </div>
              
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}