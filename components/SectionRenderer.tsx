import React from "react";
import Hero from './dynamic/Hero';
import FeatureGrid from './dynamic/FeatureGrid';
import { SectionProps } from "@/types/Models";

const COMPONENT_MAP: Record<string, React.ComponentType<Record<string, unknown>>> = {
  Hero: Hero as unknown as React.ComponentType<Record<string, unknown>>,
  FeatureGrid: FeatureGrid as unknown as React.ComponentType<Record<string, unknown>>,
};

export default function SectionRenderer({ section }: { section: SectionProps }) {
  const Component = COMPONENT_MAP[section.component];

  if (!Component) {
    return (
      <div className="p-10 border-2 border-dashed border-red-300 text-red-500 text-center">
        Unknown Component: <strong>{section.component}</strong>
      </div>
    );
  }

  const componentProps = (section.props || {}) as Record<string, unknown>;

  return <Component {...componentProps} />;
}