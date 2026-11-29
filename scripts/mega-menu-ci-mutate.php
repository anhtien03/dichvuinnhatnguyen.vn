<?php
require __DIR__.'/../backend/vendor/autoload.php';
$app=require __DIR__.'/../backend/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('testing') || config('database.default') !== 'sqlite' || !preg_match('~^/tmp/seo-ci-[A-Za-z0-9]+\\.sqlite$~', config('database.connections.sqlite.database'))) throw new RuntimeException('CI SQLite only');
$c=App\Models\Category::where('slug','fixture-category')->firstOrFail();
$action=$argv[1]??'';
if ($action==='create') {
 App\Models\Product::create(['slug'=>'mega-integration-new','name'=>'Mega integration new','category_id'=>$c->id,'is_active'=>true,'base_price'=>1000,'min_quantity'=>1,'unit'=>'cái']);
} else {
 $p=App\Models\Product::where('slug',$action==='rename'?'mega-integration-new':'mega-integration-renamed')->firstOrFail();
 match($action){
 'rename'=>$p->update(['slug'=>'mega-integration-renamed','name'=>'Mega integration renamed']),
 'hide'=>$p->update(['is_active'=>false]),
 'restore'=>$p->update(['is_active'=>true]),
 'delete'=>$p->delete(),
 default=>throw new RuntimeException('Unknown action')
 };
}
