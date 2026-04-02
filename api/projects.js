// api/projects.js
import { getDb, initDb, setCors } from './_db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const sql = getDb();
  await initDb(sql);

  try {
    // GET /api/projects  — llista tots els projectes
    if (req.method === 'GET') {
      const projects = await sql`
        SELECT p.*,
          (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count,
          (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'finalitzada') AS done_count,
          (SELECT COUNT(*) FROM members m WHERE m.project_id = p.id) AS member_count
        FROM projects p
        ORDER BY p.created_at DESC
      `;
      return res.status(200).json(projects);
    }

    // POST /api/projects  — crear projecte
    if (req.method === 'POST') {
      const { id, name, description = '', color = 'slate' } = req.body;
      if (!id || !name) return res.status(400).json({ error: 'Falten camps obligatoris' });
      const [project] = await sql`
        INSERT INTO projects (id, name, description, color)
        VALUES (${id}, ${name}, ${description}, ${color})
        RETURNING *
      `;
      return res.status(201).json(project);
    }

    // PUT /api/projects  — editar projecte  (body: { id, name, description, color })
    if (req.method === 'PUT') {
      const { id, name, description = '', color = 'slate' } = req.body;
      if (!id || !name) return res.status(400).json({ error: 'Falten camps obligatoris' });
      const [project] = await sql`
        UPDATE projects SET name=${name}, description=${description}, color=${color}
        WHERE id=${id} RETURNING *
      `;
      return res.status(200).json(project);
    }

    // DELETE /api/projects?id=xxx
    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) return res.status(400).json({ error: 'Falta id' });
      await sql`DELETE FROM projects WHERE id=${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Mètode no permès' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
