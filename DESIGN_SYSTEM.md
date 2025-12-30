# Personal Hub Design System

A consistent design system for all apps in the Personal Hub.

## 🎨 Design Principles

### Color Palette
- **Primary**: Blue-Purple gradient (`from-blue-600 to-purple-600`)
- **Secondary**: Green-Emerald gradient (`from-green-600 to-emerald-600`) 
- **Accent**: Blue-Indigo gradient (`from-blue-600 to-indigo-600`)
- **Neutrals**: `neutral-50` to `neutral-900`
- **Status Colors**: Green (success), Orange (warning), Red (error), Blue (info)

### Typography
- **Headers**: Bold font weights with gradient text effects
- **Body**: Regular neutral colors for readability
- **Interactive**: Blue accents with hover effects

### Spacing & Layout
- **Cards**: `rounded-xl` with `shadow-lg` and `ring-1 ring-black/5`
- **Padding**: `p-4` (medium), `p-6` (large)
- **Gaps**: `gap-3` (small), `gap-6` (medium)
- **Margins**: `mb-4` (small), `mb-6` (medium), `mb-8` (large)

## 📦 Components

### Button
```tsx
import { Button } from '@/components/ui';

<Button variant="primary" size="md">Primary Action</Button>
<Button variant="secondary">Secondary Action</Button>
<Button variant="outline">Outline Button</Button>
```

**Variants**: `primary`, `secondary`, `outline`, `ghost`, `destructive`
**Sizes**: `sm`, `md`, `lg`

### Card
```tsx
import { Card } from '@/components/ui';

<Card variant="default" padding="md">
  Card content
</Card>
```

**Variants**: `default`, `gradient`, `bordered`
**Padding**: `sm`, `md`, `lg`

### Input
```tsx
import { Input } from '@/components/ui';

<Input 
  label="Field Name"
  placeholder="Enter value..."
  helperText="Additional info"
/>
```

### Badge
```tsx
import { Badge } from '@/components/ui';

<Badge variant="success">Live</Badge>
<Badge variant="warning">Soon</Badge>
```

**Variants**: `default`, `success`, `warning`, `error`, `info`

### Page Header
```tsx
import { PageHeader } from '@/components/ui';

<PageHeader
  title="App Name"
  description="App description"
  backLink={{ href: "/", label: "Back to hub" }}
  icon={<span>📊</span>}
/>
```

### Form Section
```tsx
import { FormSection } from '@/components/ui';

<FormSection 
  title="Add New Item"
  variant="info"
>
  <Input placeholder="Item name..." />
  <Button>Add Item</Button>
</FormSection>
```

**Variants**: `default`, `success`, `info`, `warning`

## 🎯 Layout Patterns

### App Background
```tsx
<main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
```

### Container
```tsx
<div className="mx-auto max-w-7xl">
```

### Grid Layout
```tsx
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
```

## 🔄 Interactive States

### Hover Effects
- **Scale**: `hover:scale-105` (buttons), `hover:scale-[1.02]` (cards)
- **Shadow**: `hover:shadow-xl`
- **Colors**: `hover:bg-blue-50`, `hover:text-blue-600`

### Focus States
- **Inputs**: `focus:border-blue-500 focus:ring-2 focus:ring-blue-100`
- **Buttons**: `focus:outline-none focus:ring-2 focus:ring-blue-500`

### Transitions
- **Standard**: `transition-all duration-200`
- **Complex**: `transition-all duration-300`

## 🚀 Usage Guidelines

### For New Apps
1. Use `PageHeader` component for consistent app headers
2. Wrap content in the standard background and container
3. Use `Card` components for content sections
4. Use design system components instead of custom styling
5. Follow the color palette and spacing patterns

### Example App Structure
```tsx
export default function NewApp() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="New App"
          description="App description"
          backLink={{ href: "/", label: "Back to hub" }}
        />
        
        <Card>
          <FormSection title="Add Item" variant="info">
            <Input placeholder="Enter name..." />
            <Button variant="primary">Add</Button>
          </FormSection>
        </Card>
      </div>
    </main>
  );
}
```

## 📱 Responsive Design

### Breakpoints
- **sm**: `640px` and up
- **md**: `768px` and up  
- **lg**: `1024px` and up
- **xl**: `1280px` and up

### Grid Responsive
```tsx
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
```

### Text Responsive
```tsx
<h1 className="text-3xl md:text-4xl lg:text-5xl">
```

This design system ensures all future apps maintain visual consistency and professional polish!