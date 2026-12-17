<?php

use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\InquiryController as AdminInquiryController;
use App\Http\Controllers\Api\Admin\PropertyController as AdminPropertyController;
use App\Http\Controllers\Api\Admin\SiteController as AdminSiteController;
use App\Http\Controllers\Api\Admin\TestimonialController as AdminTestimonialController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\SiteController;
use App\Http\Controllers\Api\TestimonialController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['ok' => true]));

Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/{slug}', [PropertyController::class, 'show']);
Route::get('/testimonials', [TestimonialController::class, 'index']);
Route::get('/site', [SiteController::class, 'show']);

Route::post('/inquiries', [InquiryController::class, 'store'])->middleware('throttle:inquiries');

Route::prefix('admin')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/properties', [AdminPropertyController::class, 'index']);
        Route::post('/properties', [AdminPropertyController::class, 'store']);
        Route::put('/properties/{property}', [AdminPropertyController::class, 'update']);
        Route::delete('/properties/{property}', [AdminPropertyController::class, 'destroy']);
        Route::post('/properties/{property}/images', [AdminPropertyController::class, 'uploadImages']);
        Route::delete('/properties/{property}/images/{image}', [AdminPropertyController::class, 'destroyImage']);
        Route::post('/properties/{property}/video', [AdminPropertyController::class, 'uploadVideo']);
        Route::delete('/properties/{property}/video', [AdminPropertyController::class, 'destroyVideo']);
        Route::post('/properties/{property}/cover', [AdminPropertyController::class, 'setCover']);

        Route::get('/inquiries', [AdminInquiryController::class, 'index']);
        Route::patch('/inquiries/{inquiry}', [AdminInquiryController::class, 'update']);
        Route::delete('/inquiries/{inquiry}', [AdminInquiryController::class, 'destroy']);

        Route::get('/testimonials', [AdminTestimonialController::class, 'index']);
        Route::post('/testimonials', [AdminTestimonialController::class, 'store']);
        Route::put('/testimonials/{testimonial}', [AdminTestimonialController::class, 'update']);
        Route::delete('/testimonials/{testimonial}', [AdminTestimonialController::class, 'destroy']);

        Route::put('/settings', [AdminSiteController::class, 'updateSettings']);
        Route::get('/team', [AdminSiteController::class, 'teamIndex']);
        Route::post('/team', [AdminSiteController::class, 'teamStore']);
        Route::put('/team/{member}', [AdminSiteController::class, 'teamUpdate']);
        Route::delete('/team/{member}', [AdminSiteController::class, 'teamDestroy']);
        Route::post('/team/{member}/photo', [AdminSiteController::class, 'teamPhoto']);
    });
});
