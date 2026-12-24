"use client";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { DropdownMenu } from "radix-ui";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { applyTheme, parseTheme, readTheme, setTheme, subscribeToTheme, type Theme } from "@/lib/theme";
import styles from "./theme-switch.module.css";

const options = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
] as const;

function useTheme(): Theme {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => "system" as const);
  useLayoutEffect(applyTheme, []);
  return theme;
}

export function ThemeMenu() {
  const theme = useTheme();
  const { label, Icon } = options.find((option) => option.value === theme)!;
  return <DropdownMenu.Root modal={false}>
    <DropdownMenu.Trigger asChild>
      <Button variant="ghost" size="icon" aria-label={`Theme: ${label}`} title="Theme" className="text-muted-foreground"><Icon aria-hidden="true" className="size-5"/></Button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content align="end" sideOffset={6} className={styles.menu}>
        <DropdownMenu.RadioGroup value={theme} onValueChange={(value) => { const next = parseTheme(value); if (next) setTheme(next); }} aria-label="Theme">
          {options.map((option) => <DropdownMenu.RadioItem key={option.value} value={option.value} className={styles.item}>
            <option.Icon aria-hidden="true"/>{option.label}
            <DropdownMenu.ItemIndicator className={styles.indicator}><Check aria-hidden="true"/></DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>)}
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>;
}

export function ThemeOptions({ name, className = "" }: { name: string; className?: string }) {
  const theme = useTheme();
  return <fieldset className={`${styles.options} ${className}`}>
    <legend>Theme</legend>
    <div>{options.map((option) => <label key={option.value}>
      <input type="radio" name={name} value={option.value} checked={theme === option.value} onChange={() => setTheme(option.value)}/>
      <option.Icon aria-hidden="true"/>{option.label}
    </label>)}</div>
  </fieldset>;
}
