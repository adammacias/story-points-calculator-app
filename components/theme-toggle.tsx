"use client";

import { MoonOutlined, SunOutlined } from '@ant-design/icons'

import { toggleTheme } from '@/lib/theme'

type ThemeToggleProps = {
  label: string;
};

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ label }) => (
  <button type="button" className="toolbar-button" aria-label={label} title={label} onClick={toggleTheme}>
    <MoonOutlined aria-hidden className="dark:hidden!" />
    <SunOutlined aria-hidden className="hidden! dark:inline-flex!" />
  </button>
)
