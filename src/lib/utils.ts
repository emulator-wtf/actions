import {
  getBooleanInput,
  getInput,
  getMultilineInput,
  setSecret,
} from "@actions/core";

export function getOptionalStringInput(name: string): string | undefined {
  const value = getInput(name);
  return undefinedIfEmpty(value);
}

/**
 * Like {@link getOptionalStringInput}, but also masks the value in the job log.
 * GitHub only masks values it knows are secrets (e.g. `secrets.*`), anything
 * else would otherwise show up in plain text when exec echoes the command line.
 */
export function getOptionalSecretInput(name: string): string | undefined {
  const value = getOptionalStringInput(name);
  if (value !== undefined) {
    setSecret(value);
  }
  return value;
}

/**
 * Reads a multiline input of `key=value` entries and masks each value in the
 * job log. Keys are left visible, entries without a `=` are masked whole.
 */
export function getOptionalSecretKeyValueInput(
  name: string,
): string[] | undefined {
  const entries = getOptionalMultilineInput(name);
  entries?.forEach((entry) => {
    const separator = entry.indexOf("=");
    const value = separator === -1 ? entry : entry.slice(separator + 1);
    if (value.length > 0) {
      setSecret(value);
    }
  });
  return entries;
}

export function getOptionalBooleanInput(name: string): boolean | undefined {
  const value = getOptionalStringInput(name);
  if (value !== undefined) {
    return getBooleanInput(name);
  }
  return undefined;
}

export function getOptionalMultilineInput(name: string): string[] | undefined {
  const value = getMultilineInput(name)
    .map((x) => x.trim())
    .filter((x) => x.length > 0);
  if (value.length > 0) {
    return value;
  }
  return undefined;
}

export function undefinedIfEmpty(
  value: string | undefined,
): string | undefined {
  if (value == null || value.trim() === "") {
    return undefined;
  }
  return value;
}

export function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return `An unknown error occurred: ${JSON.stringify(error)}`;
}
