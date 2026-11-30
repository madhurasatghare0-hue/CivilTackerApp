package com.civilplantrackerapp

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  // Name of the main component registered in index.js
  override fun getMainComponentName(): String = "CivilPlanTrackerApp"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  // Required by react-native-screens: prevents a crash when Android restores the app
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
  }
}