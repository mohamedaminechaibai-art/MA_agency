<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    protected $fillable = ['name', 'role', 'bio', 'photo_path', 'sort_order'];

    protected $casts = [
        'sort_order' => 'integer',
    ];
}
