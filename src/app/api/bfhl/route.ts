import { NextRequest, NextResponse } from 'next/server';
import { processInput, buildHierarchies } from '@/lib/graph-utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { data } = body;

    if (!data || !Array.isArray(data)) {
      return NextResponse.json(
        { is_success: false, message: "Invalid input: 'data' must be an array of strings" },
        { status: 400 }
      );
    }

    const { validEdges, invalidEntries, duplicateEdges } = processInput(data);
    const { hierarchies, total_trees, total_cycles, largest_tree_root } = buildHierarchies(validEdges);

    const response = {
      user_id: "MooriPrudhviKumarReddy_09052006",
      email_id: "m.prudhvi98491@gmail.com",
      college_roll_number: "RA2311026010746",
      hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary: {
        total_trees,
        total_cycles,
        largest_tree_root
      }
    };

    const response_headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    return NextResponse.json(response, { headers: response_headers });
  } catch (error: any) {
    return NextResponse.json(
      { is_success: false, message: error.message || "Internal Server Error" },
      { 
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
        }
      }
    );
  }
}

export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}

// Optional: Handle GET for basic info or health check
export async function GET() {
  return NextResponse.json({ operation_code: 1 }, {
    headers: {
      'Access-Control-Allow-Origin': '*',
    }
  });
}
