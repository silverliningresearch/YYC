var quota_data;
var interview_data;
var today_flight_list;
var this_month_flight_list;
var daily_plan_data;
var removed_ids_data;

var currentMonth;
var currentQuarter; //2027-Q1
var currentDate;
var nextDate;
var download_time;

var total_quota;
var total_arrival_quota = 150;
var total_completed;
var total_completed_percent;

var total_quota_completed;
var total_hard_quota;
var Oct_2023_cut_off_day = 6;
var Nov_2023_cut_off_day = 6;
var Dec_2023_cut_off_day = 13;
var Jan_2024_cut_off_day = 14;
var Feb_2024_cut_off_day = 3;
/************************************/
function initCurrentTimeVars() {
  var d = new Date();
      
  var month = '' + (d.getMonth() + 1); //month start from 0;
  
  var day = '' + d.getDate();
  var year = d.getFullYear();

  if (month.length < 2) 
      month = '0' + month;
  if (day.length < 2) 
      day = '0' + day;

  currentMonth =[month,year].join('-')
  currentDate = [day, month,year].join('-');
  
  //next day
  var tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate()+1);
  var tomorrowMonth = '' + (tomorrow.getMonth() + 1); //month start from 0;
  var tomorrowDay = '' + tomorrow.getDate();
  var tomorrowYear = tomorrow.getFullYear();

  if (tomorrowMonth.length < 2) 
  tomorrowMonth = '0' + tomorrowMonth;
  if (tomorrowDay.length < 2) 
  tomorrowDay = '0' + tomorrowDay;
  nextDate  = [tomorrowDay, tomorrowMonth, tomorrowYear].join('-');

  //special patch for Nov: 01-05 Nov calcuated as Oct    
  if ((year == 2023) && (month == 11) &&  (day <= Oct_2023_cut_off_day))
  {
    currentMonth = "10-2023";
  } 
  else if ((year == 2023) && (month == 12) &&  (day<= Nov_2023_cut_off_day))
  {
    currentMonth = "11-2023";
  } 
  else if ((year == 2024) && (month == '01') &&  (day<= Dec_2023_cut_off_day))
  {
    currentMonth = "12-2023";
  } 
  else if ((year == 2024) && (month == '02') &&  (day<= Jan_2024_cut_off_day))
  {
    currentMonth = "01-2024";
  } 
  else if ((year == 2024) && (month == '03') &&  (day<= Feb_2024_cut_off_day))
  {
    currentMonth = "02-2024";
  } 
  
  
  //return [day, month,year].join('-');
  currentQuarter = getQuarter(currentMonth.substring(0,2), currentMonth.substring(3,7));
  if (document.getElementById('year_month') && document.getElementById('year_month').value.length > 0)
  {
    if (document.getElementById('year_month').value != "current-quarter")
    {
      currentQuarter = document.getElementById('year_month').value;
    }
  }
  console.log("currentQuarter: ", currentQuarter);
  switch(currentQuarter) {
    case "2027-Q1":
      total_quota = 300;
      break;

    default:
      total_quota = 300;
      break;
  }
}

function isCurrentMonth(interviewEndDate)
{
// Input: "2023-04-03 10:06:22 GMT"
  var interviewDateParsed = interviewEndDate.split("-")

  var interviewYear = (interviewDateParsed[0]);
  var interviewMonth =(interviewDateParsed[1]);
  var interviewDay =(interviewDateParsed[2]);
  var result = false;
  
  //special patch for Nov: 01-05 Nov calcuated as Oct    
  if ((interviewYear == 2023) && (interviewMonth == 11) &&  (parseInt(interviewDay) <= Oct_2023_cut_off_day))
  {
    interviewMonth = 10;
    interviewYear = 2023; 
  } 
  else if ((interviewYear == 2023) && (interviewMonth == 12) &&  (parseInt(interviewDay) <= Nov_2023_cut_off_day))
  {
    interviewMonth = 11;
    interviewYear = 2023; 
  } 
  else if ((interviewYear == 2024) && (interviewMonth == '01') &&  (parseInt(interviewDay) <= Dec_2023_cut_off_day))
  {
    interviewMonth = 12;
    interviewYear = 2023; 
  }
  else if ((interviewYear == 2024) && (interviewMonth == '02') &&  (parseInt(interviewDay) <= Jan_2024_cut_off_day))
  {
    interviewMonth = "01";
    interviewYear = 2024; 
  }  
  else if ((interviewYear == 2024) && (interviewMonth == '03') &&  (parseInt(interviewDay) <= Feb_2024_cut_off_day))
  {
    interviewMonth = "02";
    interviewYear = 2024; 
  }  

  if ( currentMonth == [interviewMonth,interviewYear].join('-'))
  {
    result = true;
  }
   return result;
}

function notDeparted(flight_time) {
  var current_time = new Date().toLocaleString('dk-DK', { timeZone: 'America/Edmonton', hour12: false});
  //15:13:27
  var current_time_value  = current_time.substring(current_time.length-8,current_time.length-6) * 60;
  current_time_value += current_time.substring(current_time.length-5,current_time.length-3)*1;

  //Time: 0805    
  var flight_time_value = flight_time.substring(0,2) * 60 + flight_time.substring(2,4)*1;

  var result = (flight_time_value > current_time_value);
  return (result);
}

function isvalid_id(id)
{
  valid = true;

  var i = 0;
  for (i = 0; i < removed_ids_data.length; i++) 
  { 
    if (removed_ids_data[i].removed_id == id)
    {
      valid = false;
    }
  }
  return valid;
}
function getQuarter(month, year) {
  return year + "-Q" + Math.ceil(month / 3); //01, 2027 -> 2027-Q1
}

function prepareInterviewData() {
  var quota_data_temp = JSON.parse(airport_airline_quota);
  removed_ids_data = JSON.parse(removed_ids);

  var interview_data_temp  = JSON.parse(interview_statistics);
  var flight_list_temp  = JSON.parse(YYC_Flight_List_Raw);

  initCurrentTimeVars();	

  //get quota data
  quota_data = [];
  quota_data.length = 0;
  for (i = 0; i < quota_data_temp.length; i++) {
    if (quota_data_temp[i].Period == currentQuarter)
    {
      quota_data.push(quota_data_temp[i]);
    }
  }
  //get relevant interview data
  //empty the list
  interview_data = [];
  interview_data.length = 0;

  
  download_time = interview_data_temp[0].download_time;

  for (i = 0; i < interview_data_temp.length; i++) {
    var interview = interview_data_temp[i];

    //only get complete interview & not test
    if (//(interview.InterviewState == "Complete")&& 
      (getQuarter(interview.Interview_Date.substring(5,7), interview.Interview_Date.substring(0,4)) == currentQuarter)
      )
    {
      
      if (interview["Dest"] && interview["AirlineCode"]) {

        interview.Airport_Airline = interview["Dest"] + "-" + interview["AirlineCode"].substring(0,2); //YVR, WS123 -> YVR-WS
        interview.InterviewEndDate = interview["Interview_Date"];
        interview_data.push(interview);
      }
      else{
        console.log("ignored interview: ", interview);
      }
    }
  }

  //prepare flight list
  //empty the list
  today_flight_list = [];
  today_flight_list.length = 0;
  
  this_month_flight_list  = [];
  this_month_flight_list.length = 0;
  
  for (i = 0; i < flight_list_temp.length; i++) {
    let flight = flight_list_temp[i];
    flight.Airport_Airline = flight.Dest + "-" + flight.AirlineCode;

    //currentMonth: 02-2023
    //flight.Date: 08-02-2023
    if (getQuarter(flight.Date.substring(3,5), flight.Date.substring(6,10)) == currentQuarter) { 
      this_month_flight_list.push(flight);
    }

    //special patch for Nov: 01-05 Nov calcuated as Oct    
    // if ((currentMonth == "10-2023") && (flight.Date.substring(3,10) == "11-2023"))
    // {
    //   this_month_flight_list.push(flight);
    // }

    //only get today & not departed flight
    if (((currentDate == flight.Date) && notDeparted(flight.Time))
        //|| (nextDate == flight.Date)
        )
    { 
      //flight.Date_Time = flight.Date + " " + flight.Time;
      flight.Date_Time = flight.Time;

      flight.nextDay = 0; //display two date info
      if (nextDate == flight.Date) {
        flight.nextDay = 1;
      }
      today_flight_list.push(flight);
    }
  }

  //add quota data
  //empty the list
  daily_plan_data = [];
  daily_plan_data.length = 0;
  
  for (i = 0; i < today_flight_list.length; i++) {
    let flight = today_flight_list[i];
    for (j = 0; j < quota_data.length; j++) {
      let quota = quota_data[j];
      if ((quota.Airport_Airline == flight.Airport_Airline) && (quota.Quota>0))
      {
        flight.Quota = quota.Quota;
        daily_plan_data.push(flight);
        break;
       }
    }
  }

  // console.log("daily_plan_data", daily_plan_data);
  // console.log("today_flight_list", today_flight_list);
  //   console.log("quota_data", quota_data);


}
