// api/members.js  — gestiona membres i activitat
import { getDb, initDb, setCors } from './_db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const sql = getDb();
  await initDb(sql);

  try {
    // GET /api/members?project_id=xxx          → membres
    // GET /api/members?project_id=xxx&type=activity → activitat
    if (req.method === 'GET') {
      const { project_id, type } = req.query;
      if (!project_id) return res.status(400).json({ error: 'Falta project_id' });

      if (type === 'activity') {
        const rows = await sql`
          SELECT * FROM activity WHERE project_id=${project_id}
          ORDER BY created_at DESC LIMIT 50
        `;
        return res.status(200).json(rows);
      }

      const members = await sql`
        SELECT * FROM members WHERE project_id=${project_id} ORDER BY created_at ASC
      `;
      return res.status(200).json(members);
    }

    // POST /api/members  — afegir membre
    if (req.method === 'POST') {
      const { id, project_id, name, role = 'editor', added_by = '' } = req.body;
      if (!id || !project_id || !name) return res.status(400).json({ error: 'Falten camps' });

      const [member] = await sql`
        INSERT INTO members (id, project_id, name, role)
        VALUES (${id}, ${project_id}, ${name}, ${role})
        RETURNING *
      `;
      await sql`
        INSERT INTO activity (project_id, message, author)
        VALUES (${project_id}, ${`Membre afegit: "${name}" (${role})`}, ${added_by})
      `;
      return res.status(201).json(member);
    }

    // DELETE /api/members?id=xxx&project_id=xxx&deleted_by=xxx&name=xxx
    if (req.method === 'DELETE') {
      const { id, project_id, deleted_by = '', name = '' } = req.query;
      if (!id) return res.status(400).json({ error: 'Falta id' });
      await sql`DELETE FROM members WHERE id=${id}`;
      if (project_id) {
        await sql`
          INSERT INTO activity (project_id, message, author)
          VALUES (${project_id}, ${`Membre eliminat: "${name}"`}, ${deleted_by})
        `;
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Mètode no permès' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
