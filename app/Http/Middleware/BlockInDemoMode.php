<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps visitors of the public demo from breaking it for the next person.
 * "demo" sends the user back with a message; "demo:hide" answers 404 (used
 * for registration).
 */
class BlockInDemoMode
{
    public function handle(Request $request, Closure $next, string $mode = 'back'): Response
    {
        if (! config('plantops.demo_mode')) {
            return $next($request);
        }

        if ($mode === 'hide') {
            abort(404);
        }

        return back()->with('error', __('This is disabled in the public demo so the demo accounts keep working for everyone.'));
    }
}
