import { getSession } from 'next-auth/react';
import { getRestaurantAirtableClient } from '../../../lib/airtable';

export default async function handler(req, res) {
  const session = await getSession({ req });
  
  if (!session) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  const client = getRestaurantAirtableClient(
    session.user.restaurantBaseId,
    session.user.restaurantApiKey
  );

  try {
    switch (req.method) {
      case 'GET':
        const filterFormula = session.user.localId 
          ? `{Local_Asociado} = '${session.user.localId}'`
          : null;
        const records = await client.getRecords('Reservas', filterFormula);
        return res.status(200).json(records);

      case 'POST':
        const newRecord = await client.createRecord('Reservas', {
          ...req.body,
          Local_Asociado: [session.user.localId]
        });
        return res.status(201).json(newRecord);

      case 'PUT':
        const { id } = req.query;
        const updatedRecord = await client.updateRecord('Reservas', id, req.body);
        return res.status(200).json(updatedRecord);

      case 'DELETE':
        const { id: deleteId } = req.query;
        await client.deleteRecord('Reservas', deleteId);
        return res.status(200).json({ success: true });

      default:
        return res.status(405).json({ error: 'Método no permitido' });
    }
  } catch (error) {
    console.error('Error en API de reservas:', error);
    return res.status(500).json({ error: error.message });
  }
}
