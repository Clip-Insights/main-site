import { createElement, type ComponentType } from "react";
import * as runtime from "react/jsx-runtime";
import { ContactDetails } from "./contact-details";
import { ContactPage } from "./contact-page";
import { DeveloperContacts } from "./developer-contacts";
import { FounderBlock } from "./founder-block";
import { NoteExample, SummaryExample } from "./note-example";
import { StudyExample } from "./study-example";

type MDXComponents = Record<string, ComponentType<Record<string, unknown>>>;
type CompiledMDXComponent = ComponentType<{
  components?: MDXComponents;
}>;

// Every custom component used in MDX content. Routes pass overrides on top.
export const sharedComponents: MDXComponents = {
  StudyExample,
  NoteExample,
  SummaryExample,
  ContactDetails,
  DeveloperContacts,
  ContactPage,
  FounderBlock,
};

const componentCache = new Map<string, CompiledMDXComponent>();

interface MDXContentProps {
  code: string;
  components?: MDXComponents;
}

function getMDXComponent(code: string) {
  const cachedComponent = componentCache.get(code);
  if (cachedComponent) return cachedComponent;

  const factory = new Function(code);
  const Component = factory({ ...runtime }).default as CompiledMDXComponent;
  componentCache.set(code, Component);

  return Component;
}

export function MDXContent({ code, components }: MDXContentProps) {
  return createElement(getMDXComponent(code), {
    components: { ...sharedComponents, ...components },
  });
}
