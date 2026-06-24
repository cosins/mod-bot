import {
  Message,
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  MessageFlags,
} from "discord.js";

export type ResponseType = "success" | "error" | "warning" | "info";

const COLORS: Record<ResponseType, number> = {
  success: 0x2ecc71,
  error: 0xe74c3c,
  warning: 0xf39c12,
  info: 0x3498db,
};

const ICONS: Record<ResponseType, string> = {
  success: "✅",
  error: "❌",
  warning: "⚠️",
  info: "ℹ️",
};

export interface ContainerField {
  label: string;
  value: string;
}

export interface ContainerOptions {
  type: ResponseType;
  title: string;
  description: string;
  fields?: ContainerField[];
}

function buildPayload(options: ContainerOptions) {
  const { type, title, description, fields = [] } = options;
  const icon = ICONS[type];
  const color = COLORS[type];

  const container = new ContainerBuilder().setAccentColor(color);

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(`## ${icon} ${title}`)
  );
  container.addSeparatorComponents(
    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
  );
  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(description)
  );

  if (fields.length > 0) {
    container.addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
    );
    for (const field of fields) {
      container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`**${field.label}**\n${field.value}`)
      );
    }
  }

  return {
    flags: MessageFlags.IsComponentsV2,
    components: [container],
  };
}

export async function replyContainer(message: Message, options: ContainerOptions) {
  return message.reply(buildPayload(options));
}

export const replySuccess = (message: Message, title: string, description: string, fields?: ContainerField[]) =>
  replyContainer(message, { type: "success", title, description, fields });

export const replyError = (message: Message, title: string, description: string) =>
  replyContainer(message, { type: "error", title, description });

export const replyInfo = (message: Message, title: string, description: string, fields?: ContainerField[]) =>
  replyContainer(message, { type: "info", title, description, fields });
