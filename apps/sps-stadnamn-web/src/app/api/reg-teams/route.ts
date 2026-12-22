import { registrationTeamNames } from '../_utils/post'

export async function GET() {
  return Response.json(await registrationTeamNames())
}
