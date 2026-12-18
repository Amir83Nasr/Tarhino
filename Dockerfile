FROM oven/bun:1.4.5

WORKDIR /app

COPY . .

RUN bun install --frozen-lockfile \
  && bun run db:generate \
  && bun x turbo run build --filter=@tarhino/web

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

WORKDIR /app/apps/web

CMD ["bun", "x", "next", "start", "--hostname", "0.0.0.0"]
