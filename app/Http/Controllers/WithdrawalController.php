<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class WithdrawalController extends Controller
{
    public function create(Request $request): Response
    {
        abort(501);
    }

    public function store(Request $request): RedirectResponse
    {
        abort(501);
    }
}
