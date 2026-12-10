import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	RESEND_API_KEY: { description: "Resend API key", schema: (value) => value },
	DATABASE_URL: { description: "The database connection string.", schema: (value) => value }
});
