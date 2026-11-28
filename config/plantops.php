<?php

return [

    /*
    | Public demo mode. When on, self-registration is closed, the demo
    | accounts cannot change their email/password or delete themselves, and
    | the database is reset to fresh demo data every night.
    */
    'demo_mode' => (bool) env('DEMO_MODE', false),

    // Time (app timezone) of the nightly demo reset.
    'demo_reset_at' => env('DEMO_RESET_AT', '03:00'),

];
