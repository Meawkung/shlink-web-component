# Shlink Web Component (Thai Edition 🇹🇭)

> A customized, fully Thai-localized React component library for [Shlink](https://shlink.io), maintained by [@Meawkung](https://github.com/Meawkung).

---

## ✨ Features in this Custom Fork

1. **🇹🇭 100% Thai Localization (ภาษาไทยเต็มรูปแบบ)**
   - แปลส่วนประกอบ UI ทั้งหมด: เมนูนำทาง, ตารางลิงก์ย่อ, กราฟสถิติ (ตามเวลา/อุปกรณ์/สถานที่), หน้ารายละเอียด, โมดอล QR Code, การจัดการแท็ก และการจัดการโดเมน

2. **🏷️ Locked & Fallback Author Tags**
   - รองรับการดึงและล็อคแท็กผู้สร้าง (`author tag`) อัตโนมัติ ป้องกันการลบแท็กชื่อผู้สร้างออกจากฟอร์ม
   - มี Fail-safe Interceptor ที่ระดับ Redux Thunk action (`createShortUrlThunk`) เพื่อรับประกันการแนบแท็กผู้สร้าง 100%

3. **⚙️ Enhanced Settings**
   - รองรับการตั้งค่า Default Tags ในหน้า Settings ของฟอร์มสร้างลิงก์ย่อ

---

### Installation

```bash
npm install @shlinkio/shlink-web-component
```

### Basic usage

This package exports a `ShlinkWebComponent` react component, which renders a set of sections that can be used to provide a convenient UI to interact with every aspect of a Shlink server: short URLs, tags, domains, etc.

The main prop is the `apiClient`, which is used by the component in order to know how to consume the server's API.

Its implementation is up to the consumer, which gives you the flexibility to directly interact with Shlink from the browser, or through some dedicated proxy or backend-for-frontend.

```tsx
import { ShlinkWebComponent } from '@shlinkio/shlink-web-component';
import type { ShlinkApiClient } from '@shlinkio/shlink-js-sdk/api-contract';

export function App() {
  const apiClient: ShlinkApiClient = {
    // ...
  };

  return <ShlinkWebComponent apiClient={apiClient} />;
};
```

> **Note**
> The API client has to fulfil the type defined in `@shlinkio/shlink-js-sdk`, but that package is an optional peer dependency.
> If you don't need to import from it to define your own implementation or to use the implementation provided there, feel free to skip it.
>
> Also, this component re-exports the SDK types for your convenience, so you can choose to import from `@shlinkio/shlink-js-sdk/api-contract` or `@shlinkio/shlink-web-component/api-contract`.

### Responsive sidebar toggle

The layout rendered by `ShlinkWebComponent` includes a sidebar that is hidden and designed to slide from the left in small screen resolutions.

In touch devices, it can be shown by swiping right and hidden by swiping left, but this library provides a toggle button so that you can provide a piece of UI to toggle the sidebar.

> **Note**
> You need to make sure both `ShlinkSidebarToggleButton` and `ShlinkWebComponent` are wrapped in the same `ShlinkSidebarVisibilityProvider`.
> Additionally, you need to pass `autoSidebarToggle={false}` to `ShlinkWebComponent`, or it will try to render its own toggle button too.

```tsx
import {
  ShlinkSidebarToggleButton,
  ShlinkSidebarVisibilityProvider,
  ShlinkWebComponent,
} from '@shlinkio/shlink-web-component';

export function App() {
  return (
    <div>
      <ShlinkSidebarVisibilityProvider>
        <ShlinkSidebarToggleButton />
        <ShlinkWebComponent autoSidebarToggle={false} {...} />
      </ShlinkSidebarVisibilityProvider>
    </div>
  );
};
```

### Settings

It is possible to customize some aspects of the UI by providing some optional settings.

Settings can control default ordering for lists, real-time updates behavior, optional fields for short URL creation, etc.

Everything related with settings is exposed via the `@shlinkio/shlink-web-component/settings` entry point.

```tsx
import { ShlinkWebComponent } from '@shlinkio/shlink-web-component';
import type { Settings } from '@shlinkio/shlink-web-component/settings';

export function App() {
  const settings: Settings = {};

  return (
    <ShlinkWebComponent settings={settings} {...} />
  );
};
```

This library provides another react component which renders a form designed to configure settings for `<ShlinkWebComponent />`.


```tsx
import type { Settings } from '@shlinkio/shlink-web-component/settings';
import { ShlinkWebSettings } from '@shlinkio/shlink-web-component/settings';

export function App() {
  const [settings, setSettings] = useState<Settings>({});

  return (
    <ShlinkWebSettings settings={settings} updateSettings={setSettings} {...} />
  );
};
```

### Routes prefix

Sections are handled via client-side routing with `react-router`. `ShlinkWebComponent` will add its own `<BrowserRouter />` unless already rendered inside a router.

If you render it inside a router, make sure you pass the prefix for all routes handled by this component.

```tsx
import { ShlinkWebComponent } from '@shlinkio/shlink-web-component';
import { BrowserRouter, Routes, Route } from 'react-router';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/foo" element={<Foo />} />
        <Route path="/bar" element={<Bar />} />
        <Route path="/shlink-ui" element={<ShlinkWebComponent routesPrefix="/shlink-ui" {...} />} />
      </Routes>
    </BrowserRouter>
  );
};
```

### Tag colors storage

One of the features on `ShlinkWebComponent` is generating and handling colors for short URL tags.

By default, all colors will be generated from scratch every time the component is rendered, but you can persist them between executions by providing an object implementing this type:

```ts
type TagColorsStorage = {
  getTagColors(): Record<string, string>;

  storeTagColors(colors: Record<string, string>): void;
};
```

For example, imagine you want to persist tag colors in the browser's local storage. You could do something like this:

```tsx
import { ShlinkWebComponent } from '@shlinkio/shlink-web-component';
import type { TagColorsStorage } from '@shlinkio/shlink-web-component';

class TagColorsLocalStorage implements TagColorsStorage {
  constructor(private readonly localStorage: Storage) {
  }

  getTagColors(): Record<string, string> {
    const colors = this.localStorage.getItem('shlink_tag_colors');
    return colors ? JSON.parse(colors) : {};
  }

  storeTagColors(colors: Record<string, string>): void {
    this.localStorage.setItem('shlink_tag_colors', JSON.stringify(colors));
  }
}

export function App() {
  const tagColorsStorage = new TagColorsLocalStorage(window.localStorage);

  return (
    <ShlinkWebComponent
      tagColorsStorage={tagColorsStorage}
      {...}
    />
  );
};
```

### Styles

Currently, this component depends on `tailwind` and `@shlinkio/shlink-frontend-kit` for proper styling.

Make sure you import stylesheets as documented here for everything to work.

```css
/* src/tailwind.css */
@import 'tailwindcss';

/* Add these three lines */
@source '../node_modules/@shlinkio/shlink-frontend-kit';
@source '../node_modules/@shlinkio/shlink-web-component';
@import '@shlinkio/shlink-frontend-kit/tailwind.preset.css';
@import '@shlinkio/shlink-web-component/tailwind.preset.css';
```

```tsx
import type { Theme } from '@shlinkio/shlink-frontend-kit';
import { Checkbox, changeThemeInMarkup } from '@shlinkio/shlink-frontend-kit';
import { ShlinkWebComponent } from '@shlinkio/shlink-web-component';
import { useCallback, useState } from 'react';
import './src/tailwind.css'; // The stylesheet above

export function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const toggleTheme = useCallback((isDarkTheme: boolean) => {
    const newTheme: Theme = isDarkTheme ? 'dark' : 'light';

    setTheme(newTheme);
    changeThemeInMarkup(newTheme);
  }, []);

  return (
    <>
      <Checkbox checked={theme === 'dark'} onChange={toggleTheme}>
        Dark theme
      </Checkbox>
      <ShlinkWebComponent {...} />
    </>
  );
};
```

### Dev sandbox

Since this is a complex component, this project provides a convenient way to do some manual tests.

Simply run `node --run dev` or `docker compose up`, and a local vite server will be started on port `3002`.

Then visit http://localhost:3002 to see your changes in real time.
