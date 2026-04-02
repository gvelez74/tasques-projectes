// api/tasks.js
import { getDb, initDb, setCors } from './_db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const sql = getDb();
  await initDb(sql);

  try {
    // GET /api/tasks?project_id=xxx
    if (req.method === 'GET') {
      const { project_id } = req.query;
      if (!project_id) return res.status(400).json({ error: 'Falta project_id' });
      const tasks = await sql`
        SELECT * FROM tasks WHERE project_id=${project_id} ORDER BY created_at ASC
      `;
      return res.status(200).json(tasks);
    }

    // POST /api/tasks  — crear tasca
    if (req.method === 'POST') {
      const {
        id, project_id, name, description = '',
        status = 'pendent', priority = 'mitja',
        assignee = '', due_date = '', created_by = ''
      } = req.body;
      if (!id || !project_id || !name) return res.status(400).json({ error: 'Falten camps obligatoris' });

      const [task] = await sql`
        INSERT INTO tasks (id, project_id, name, description, status, priority, assignee, due_date, created_by, updated_by)
        VALUES (${id}, ${project_id}, ${name}, ${description}, ${status}, ${priority}, ${assignee}, ${due_date}, ${created_by}, ${created_by})
        RETURNING *
      `;

      // Log activitat
      await sql`
        INSERT INTO activity (project_id, message, author)
        VALUES (${project_id}, ${`Tasca creada: "${name}"`}, ${created_by})
      `;

      return res.status(201).json(task);
    }

    // PUT /api/tasks  — editar tasca
    if (req.method === 'PUT') {
      const {
        id, name, description = '',
        status, priority, assignee = '',
        due_date = '', updated_by = '', project_id
      } = req.body;
      if (!id || !name) return res.status(400).json({ error: 'Falten camps obligatoris' });

      // Obtenim estat anterior per al log
      const [prev] = await sql`SELECT status, name FROM tasks WHERE id=${id}`;

      const [task] = await sql`
        UPDATE tasks SET
          name=${name}, description=${description}, status=${status},
          priority=${priority}, assignee=${assignee}, due_date=${due_date},
          updated_by=${updated_by}, updated_at=NOW()
        WHERE id=${id} RETURNING *
      `;

      // Log si canvia l'estat
      if (prev && prev.status !== status) {
        const labels = { pendent: 'Pendent', 'en-proces': 'En procés', finalitzada: 'Finalitzada' };
        await sql`
          INSERT INTO activity (project_id, message, author)
          VALUES (${project_id}, ${`"${name}" → ${labels[status] || status}`}, ${updated_by})
        `;
      } else if (prev) {
        await sql`
          INSERT INTO activity (project_id, message, author)
          VALUES (${project_id}, ${`Tasca editada: "${name}"`}, ${updated_by})
        `;
      }

      return res.status(200).json(task);
    }

    // DELETE /api/tasks?id=xxx&project_id=xxx&deleted_by=xxx&name=xxx
    if (req.method === 'DELETE') {
      const { id, project_id, deleted_by = '', name = '' } = req.query;
      if (!id) return res.status(400).json({ error: 'Falta id' });
      await sql`DELETE FROM tasks WHERE id=${id}`;
      if (project_id) {
        await sql`
          INSERT INTO activity (project_id, message, author)
          VALUES (${project_id}, ${`Tasca eliminada: "${name}"`}, ${deleted_by})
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
