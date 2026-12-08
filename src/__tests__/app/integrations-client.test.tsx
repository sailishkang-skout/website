/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import IntegrationsClient from "@/app/(site)/integrations/client";

describe("Integrations page", () => {
  it("sends the REST API card to the API docs, and the other cards to contact", () => {
    render(<IntegrationsClient />);
    const docs = screen.getAllByRole("link", { name: /API docs/ });
    expect(docs).toHaveLength(1);
    expect(docs[0]).toHaveAttribute("href", "/docs/api");
    const configure = screen.getAllByRole("link", { name: /^Configure/ });
    expect(configure.length).toBeGreaterThan(0);
    for (const link of configure) expect(link).toHaveAttribute("href", "/contact");
  });
});
