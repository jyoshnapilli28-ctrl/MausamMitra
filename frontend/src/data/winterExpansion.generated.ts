// Generated from verified FrostRoute expansion reports.
// Do not manually edit.

export const WINTER_EXPANSION = {
  "dataset": {
    "baselineRows": 307313,
    "additionalRows": 268340,
    "combinedRows": 575653,
    "stations": 15,
    "rawRows": 663550,
    "lowVisibilityRows": 30074,
    "trainingRows": 374799,
    "validationRows": 121987,
    "testRows": 78867,
    "winterTestRows": 19103,
    "byYear": [
      {
        "year": 2021,
        "raw_observations": 140794,
        "cleaned_observations": 123041,
        "low_visibility_observations_below_1000m": 5524,
        "split": "training"
      },
      {
        "year": 2022,
        "raw_observations": 145350,
        "cleaned_observations": 125391,
        "low_visibility_observations_below_1000m": 5799,
        "split": "training"
      },
      {
        "year": 2023,
        "raw_observations": 146153,
        "cleaned_observations": 126367,
        "low_visibility_observations_below_1000m": 7002,
        "split": "training"
      },
      {
        "year": 2024,
        "raw_observations": 140546,
        "cleaned_observations": 121987,
        "low_visibility_observations_below_1000m": 8571,
        "split": "validation"
      },
      {
        "year": 2025,
        "raw_observations": 90707,
        "cleaned_observations": 78867,
        "low_visibility_observations_below_1000m": 3178,
        "split": "independent_test_partial_year"
      }
    ],
    "firstObservation": "2021-01-01T00:00:00+00:00",
    "lastObservation": "2025-08-24T21:30:00+00:00",
    "missingValuesAfterPreprocessing": 0,
    "duplicateStationTimestampsAfterPreprocessing": 0
  },
  "comparisons": [
    {
      "model": "baseline_5",
      "scope": "all_15",
      "season": "all_2025",
      "samples": 78867,
      "positiveCases": 3178,
      "mae": 716.6910235674793,
      "rmse": 905.7819501914317,
      "r2": 0.5423761659161095,
      "precision": 0.45275229357798163,
      "recall": 0.9317180616740088,
      "f1": 0.6093846470467175,
      "brierScore": 0.01788869467942728,
      "rocAuc": 0.9849011062384471,
      "averagePrecision": 0.7334451129038199
    },
    {
      "model": "baseline_5",
      "scope": "all_15",
      "season": "jan_feb",
      "samples": 19103,
      "positiveCases": 3122,
      "mae": 664.1650939313797,
      "rmse": 854.2774908953954,
      "r2": 0.6594762908554757,
      "precision": 0.4600499375780275,
      "recall": 0.9442664958360025,
      "f1": 0.6186778593913956,
      "brierScore": 0.07049645914362238,
      "rocAuc": 0.9421397711191393,
      "averagePrecision": 0.7498851411019856
    },
    {
      "model": "baseline_5",
      "scope": "original_5",
      "season": "all_2025",
      "samples": 42036,
      "positiveCases": 2260,
      "mae": 659.3384148795269,
      "rmse": 833.4977063058664,
      "r2": 0.63779820886888,
      "precision": 0.5492364402317009,
      "recall": 0.9230088495575222,
      "f1": 0.6886761307362166,
      "brierScore": 0.020709379724527778,
      "rocAuc": 0.9871695043126463,
      "averagePrecision": 0.8108577443723275
    },
    {
      "model": "baseline_5",
      "scope": "original_5",
      "season": "jan_feb",
      "samples": 10057,
      "positiveCases": 2217,
      "mae": 690.4931465816467,
      "rmse": 883.879366965605,
      "r2": 0.688023809894847,
      "precision": 0.5582458972289481,
      "recall": 0.9359494812810104,
      "f1": 0.6993596225143243,
      "brierScore": 0.08174804494324374,
      "rocAuc": 0.9461877088453785,
      "averagePrecision": 0.8288416312485014
    },
    {
      "model": "baseline_5",
      "scope": "additional_10",
      "season": "all_2025",
      "samples": 36831,
      "positiveCases": 918,
      "mae": 782.1487699986586,
      "rmse": 981.7997295903601,
      "r2": 0.3766237513309584,
      "precision": 0.31911013858497445,
      "recall": 0.9531590413943355,
      "f1": 0.4781420765027322,
      "brierScore": 0.014669387124491354,
      "rocAuc": 0.9816831155806391,
      "averagePrecision": 0.6009366394524982
    },
    {
      "model": "baseline_5",
      "scope": "additional_10",
      "season": "jan_feb",
      "samples": 9046,
      "positiveCases": 905,
      "mae": 634.8945627016941,
      "rmse": 820.1139341996857,
      "r2": 0.613797286815112,
      "precision": 0.32441471571906355,
      "recall": 0.9646408839779006,
      "f1": 0.4855394883203559,
      "brierScore": 0.057987372432723415,
      "rocAuc": 0.9388775592611167,
      "averagePrecision": 0.6134057058116873
    },
    {
      "model": "expanded_15",
      "scope": "all_15",
      "season": "all_2025",
      "samples": 78867,
      "positiveCases": 3178,
      "mae": 616.6702896442258,
      "rmse": 787.4141567124467,
      "r2": 0.6541659518055282,
      "precision": 0.5242557883131201,
      "recall": 0.8977344241661422,
      "f1": 0.6619489559164733,
      "brierScore": 0.017126511433281838,
      "rocAuc": 0.9865900544576349,
      "averagePrecision": 0.7622468466032022
    },
    {
      "model": "expanded_15",
      "scope": "all_15",
      "season": "jan_feb",
      "samples": 19103,
      "positiveCases": 3122,
      "mae": 626.5180573627074,
      "rmse": 807.8539743862448,
      "r2": 0.6954804633743407,
      "precision": 0.5357614644272505,
      "recall": 0.9093529788597053,
      "f1": 0.6742667141669636,
      "brierScore": 0.06695432735733561,
      "rocAuc": 0.9495766132596359,
      "averagePrecision": 0.7938240379402643
    },
    {
      "model": "expanded_15",
      "scope": "original_5",
      "season": "all_2025",
      "samples": 42036,
      "positiveCases": 2260,
      "mae": 660.8495130120516,
      "rmse": 833.3835920926324,
      "r2": 0.6378973802108178,
      "precision": 0.5527148128624143,
      "recall": 0.9278761061946903,
      "f1": 0.6927651139742319,
      "brierScore": 0.020945096618580735,
      "rocAuc": 0.9869159049526908,
      "averagePrecision": 0.7907639341185945
    },
    {
      "model": "expanded_15",
      "scope": "original_5",
      "season": "jan_feb",
      "samples": 10057,
      "positiveCases": 2217,
      "mae": 693.1430803135825,
      "rmse": 883.7833628217356,
      "r2": 0.6880915779219485,
      "precision": 0.5633955123006218,
      "recall": 0.9400090211998195,
      "f1": 0.7045300878972278,
      "brierScore": 0.08218797469518131,
      "rocAuc": 0.9455686520210249,
      "averagePrecision": 0.8244834780407923
    },
    {
      "model": "expanded_15",
      "scope": "additional_10",
      "season": "all_2025",
      "samples": 36831,
      "positiveCases": 918,
      "mae": 566.2476067550854,
      "rmse": 731.4263176724706,
      "r2": 0.6540242970610406,
      "precision": 0.4587378640776699,
      "recall": 0.8235294117647058,
      "f1": 0.5892439594699922,
      "brierScore": 0.012768279323123985,
      "rocAuc": 0.9837366591630573,
      "averagePrecision": 0.6853298864785519
    },
    {
      "model": "expanded_15",
      "scope": "additional_10",
      "season": "jan_feb",
      "samples": 9046,
      "positiveCases": 905,
      "mae": 552.4468816146472,
      "rmse": 714.0222497939492,
      "r2": 0.7072543644647082,
      "precision": 0.471875,
      "recall": 0.8342541436464088,
      "f1": 0.6027944111776448,
      "brierScore": 0.05001813552926636,
      "rocAuc": 0.9461168860165549,
      "averagePrecision": 0.7097203184528682
    }
  ],
  "cities": [
    {
      "city": "Agra",
      "cohort": "additional",
      "baseline": {
        "samples": 288,
        "positiveCases": 19,
        "mae": 619.8478938692123,
        "rmse": 764.4135735525786,
        "r2": 0.5658129328448736,
        "precision": 0.6206896551724138,
        "recall": 0.9473684210526315,
        "f1": 0.75,
        "brierScore": 0.021410543938013057,
        "rocAuc": 0.9892388964977499,
        "averagePrecision": 0.7868114156711209
      },
      "expanded": {
        "samples": 288,
        "positiveCases": 19,
        "mae": 988.0231104033454,
        "rmse": 1176.5504821008083,
        "r2": -0.028587483495860155,
        "precision": 0.6,
        "recall": 0.9473684210526315,
        "f1": 0.7346938775510204,
        "brierScore": 0.0238560276119041,
        "rocAuc": 0.9845431422422226,
        "averagePrecision": 0.7408990056390419
      }
    },
    {
      "city": "Ambala",
      "cohort": "additional",
      "baseline": {
        "samples": 1842,
        "positiveCases": 94,
        "mae": 1077.5632310658605,
        "rmse": 1374.6655053996838,
        "r2": -0.28723811031785007,
        "precision": 0.5973154362416108,
        "recall": 0.9468085106382979,
        "f1": 0.7325102880658436,
        "brierScore": 0.01944361694655046,
        "rocAuc": 0.991388334388237,
        "averagePrecision": 0.866362918180528
      },
      "expanded": {
        "samples": 1842,
        "positiveCases": 94,
        "mae": 882.5664822955366,
        "rmse": 976.7046202490875,
        "r2": 0.3501826490937171,
        "precision": 0.5740740740740741,
        "recall": 0.9893617021276596,
        "f1": 0.7265625,
        "brierScore": 0.01591935338488641,
        "rocAuc": 0.993116753493354,
        "averagePrecision": 0.8886948255448905
      }
    },
    {
      "city": "Amritsar",
      "cohort": "original",
      "baseline": {
        "samples": 10761,
        "positiveCases": 754,
        "mae": 760.6157798889935,
        "rmse": 933.120246484411,
        "r2": 0.6542954604213482,
        "precision": 0.6865364850976362,
        "recall": 0.8859416445623343,
        "f1": 0.7735958309206716,
        "brierScore": 0.026190901680693962,
        "rocAuc": 0.9892351216217614,
        "averagePrecision": 0.8805882062246875
      },
      "expanded": {
        "samples": 10761,
        "positiveCases": 754,
        "mae": 764.9127433908749,
        "rmse": 937.9435861565523,
        "r2": 0.6507122995388409,
        "precision": 0.7220412595005429,
        "recall": 0.8819628647214854,
        "f1": 0.7940298507462686,
        "brierScore": 0.026154034427708146,
        "rocAuc": 0.9897724775680896,
        "averagePrecision": 0.879759169765825
      }
    },
    {
      "city": "Chandigarh",
      "cohort": "original",
      "baseline": {
        "samples": 1819,
        "positiveCases": 72,
        "mae": 461.77338106914937,
        "rmse": 748.3456865215524,
        "r2": 0.5202932063404603,
        "precision": 0.42758620689655175,
        "recall": 0.8611111111111112,
        "f1": 0.5714285714285714,
        "brierScore": 0.02393665926544924,
        "rocAuc": 0.9736890224511862,
        "averagePrecision": 0.5415529973081371
      },
      "expanded": {
        "samples": 1819,
        "positiveCases": 72,
        "mae": 437.04245708267797,
        "rmse": 733.3129044066933,
        "r2": 0.5393723490251816,
        "precision": 0.45,
        "recall": 0.875,
        "f1": 0.5943396226415094,
        "brierScore": 0.02304956803640953,
        "rocAuc": 0.9738440501176621,
        "averagePrecision": 0.5631929903809635
      }
    },
    {
      "city": "Delhi",
      "cohort": "original",
      "baseline": {
        "samples": 11072,
        "positiveCases": 616,
        "mae": 779.8757811462916,
        "rmse": 940.1069481442746,
        "r2": 0.476345597096822,
        "precision": 0.4791666666666667,
        "recall": 0.8961038961038961,
        "f1": 0.6244343891402715,
        "brierScore": 0.02514473028723256,
        "rocAuc": 0.9801373131936923,
        "averagePrecision": 0.715232960886384
      },
      "expanded": {
        "samples": 11072,
        "positiveCases": 616,
        "mae": 779.4895164880569,
        "rmse": 937.6328615873443,
        "r2": 0.479098180822366,
        "precision": 0.4685430463576159,
        "recall": 0.9188311688311688,
        "f1": 0.6206140350877193,
        "brierScore": 0.025615982024044255,
        "rocAuc": 0.9797088013841553,
        "averagePrecision": 0.6804265727640416
      }
    },
    {
      "city": "Gaya",
      "cohort": "additional",
      "baseline": {
        "samples": 6531,
        "positiveCases": 48,
        "mae": 778.6508918446451,
        "rmse": 964.1399983467584,
        "r2": 0.42193095808008063,
        "precision": 0.37719298245614036,
        "recall": 0.8958333333333334,
        "f1": 0.5308641975308642,
        "brierScore": 0.0034093603084369055,
        "rocAuc": 0.9853784256259961,
        "averagePrecision": 0.7455520793432828
      },
      "expanded": {
        "samples": 6531,
        "positiveCases": 48,
        "mae": 590.0504147134478,
        "rmse": 774.8514347747268,
        "r2": 0.6266326013217968,
        "precision": 0.4430379746835443,
        "recall": 0.7291666666666666,
        "f1": 0.5511811023622047,
        "brierScore": 0.0034832984673378465,
        "rocAuc": 0.9909667592164122,
        "averagePrecision": 0.73159235169187
      }
    },
    {
      "city": "Gorakhpur",
      "cohort": "additional",
      "baseline": {
        "samples": 1879,
        "positiveCases": 84,
        "mae": 1492.8532508392286,
        "rmse": 1664.5994128289135,
        "r2": -6.16599351025664,
        "precision": 0.44086021505376344,
        "recall": 0.9761904761904762,
        "f1": 0.6074074074074074,
        "brierScore": 0.019302626029167,
        "rocAuc": 0.9848985276561879,
        "averagePrecision": 0.7697363655154229
      },
      "expanded": {
        "samples": 1879,
        "positiveCases": 84,
        "mae": 558.4048941419421,
        "rmse": 701.1194776911578,
        "r2": -0.2712793746232822,
        "precision": 0.43617021276595747,
        "recall": 0.9761904761904762,
        "f1": 0.6029411764705882,
        "brierScore": 0.01916710090196518,
        "rocAuc": 0.9847592518901711,
        "averagePrecision": 0.7701898721702483
      }
    },
    {
      "city": "Guwahati",
      "cohort": "additional",
      "baseline": {
        "samples": 10736,
        "positiveCases": 120,
        "mae": 754.3754999374274,
        "rmse": 904.5324176046608,
        "r2": -0.15774355256531902,
        "precision": 0.13356164383561644,
        "recall": 0.975,
        "f1": 0.23493975903614459,
        "brierScore": 0.013404667741824158,
        "rocAuc": 0.9801164908314494,
        "averagePrecision": 0.2897269968976825
      },
      "expanded": {
        "samples": 10736,
        "positiveCases": 120,
        "mae": 562.0646794327401,
        "rmse": 724.6008293653745,
        "r2": 0.25704629587098815,
        "precision": 0.24427480916030533,
        "recall": 0.26666666666666666,
        "f1": 0.2549800796812749,
        "brierScore": 0.01009053372420375,
        "rocAuc": 0.9689748963828184,
        "averagePrecision": 0.19648488438581796
      }
    },
    {
      "city": "Hisar",
      "cohort": "additional",
      "baseline": {
        "samples": 1764,
        "positiveCases": 72,
        "mae": 751.263058369254,
        "rmse": 927.0350931669354,
        "r2": 0.22941526291689762,
        "precision": 0.26907630522088355,
        "recall": 0.9305555555555556,
        "f1": 0.4174454828660436,
        "brierScore": 0.030080631171497393,
        "rocAuc": 0.9516967100078801,
        "averagePrecision": 0.5174426299532262
      },
      "expanded": {
        "samples": 1764,
        "positiveCases": 72,
        "mae": 351.65843262362756,
        "rmse": 572.9949359045476,
        "r2": 0.7056055484695549,
        "precision": 0.391812865497076,
        "recall": 0.9305555555555556,
        "f1": 0.551440329218107,
        "brierScore": 0.01903822363564324,
        "rocAuc": 0.9712618203309693,
        "averagePrecision": 0.7417372286614095
      }
    },
    {
      "city": "Kanpur",
      "cohort": "additional",
      "baseline": {
        "samples": 374,
        "positiveCases": 10,
        "mae": 752.242747247677,
        "rmse": 1014.0799697102096,
        "r2": -0.7945111403933334,
        "precision": 0.21052631578947367,
        "recall": 0.8,
        "f1": 0.3333333333333333,
        "brierScore": 0.03510113175848698,
        "rocAuc": 0.9557692307692308,
        "averagePrecision": 0.32713498731690593
      },
      "expanded": {
        "samples": 374,
        "positiveCases": 10,
        "mae": 344.9956322158105,
        "rmse": 562.2233570490483,
        "r2": 0.44840601997564744,
        "precision": 0.2692307692307692,
        "recall": 0.7,
        "f1": 0.3888888888888889,
        "brierScore": 0.018109313785295858,
        "rocAuc": 0.970054945054945,
        "averagePrecision": 0.5651351954923384
      }
    },
    {
      "city": "Lucknow",
      "cohort": "original",
      "baseline": {
        "samples": 9701,
        "positiveCases": 256,
        "mae": 621.2959060574556,
        "rmse": 786.0152456317887,
        "r2": 0.5059979541298039,
        "precision": 0.46788990825688076,
        "recall": 0.99609375,
        "f1": 0.6367041198501873,
        "brierScore": 0.00830222996566135,
        "rocAuc": 0.9964866496823717,
        "averagePrecision": 0.8381548482928255
      },
      "expanded": {
        "samples": 9701,
        "positiveCases": 256,
        "mae": 624.739255658759,
        "rmse": 782.6234024909088,
        "r2": 0.5102522283365962,
        "precision": 0.4696132596685083,
        "recall": 0.99609375,
        "f1": 0.6382978723404256,
        "brierScore": 0.007887288385890413,
        "rocAuc": 0.9970671072657491,
        "averagePrecision": 0.88611776306314
      }
    },
    {
      "city": "Ludhiana",
      "cohort": "additional",
      "baseline": {
        "samples": 889,
        "positiveCases": 46,
        "mae": 544.731155686693,
        "rmse": 859.7322168176844,
        "r2": 0.48243980324465274,
        "precision": 0.6307692307692307,
        "recall": 0.8913043478260869,
        "f1": 0.7387387387387387,
        "brierScore": 0.019513944784231907,
        "rocAuc": 0.9899169632265717,
        "averagePrecision": 0.8547438550234517
      },
      "expanded": {
        "samples": 889,
        "positiveCases": 46,
        "mae": 484.37647177239603,
        "rmse": 698.3062065419884,
        "r2": 0.6585506654719142,
        "precision": 0.5432098765432098,
        "recall": 0.9565217391304348,
        "f1": 0.6929133858267716,
        "brierScore": 0.018149986851666133,
        "rocAuc": 0.9893625251431223,
        "averagePrecision": 0.8513100377592399
      }
    },
    {
      "city": "Patiala",
      "cohort": "additional",
      "baseline": {
        "samples": 1861,
        "positiveCases": 91,
        "mae": 556.2865294152308,
        "rmse": 795.5473638887584,
        "r2": 0.5410424207688374,
        "precision": 0.3744493392070485,
        "recall": 0.9340659340659341,
        "f1": 0.5345911949685535,
        "brierScore": 0.028019502169357426,
        "rocAuc": 0.9670112373502204,
        "averagePrecision": 0.5893504954936964
      },
      "expanded": {
        "samples": 1861,
        "positiveCases": 91,
        "mae": 668.5583846356153,
        "rmse": 805.1115297557948,
        "r2": 0.5299408008251549,
        "precision": 0.4017857142857143,
        "recall": 0.989010989010989,
        "f1": 0.5714285714285714,
        "brierScore": 0.021847683580930418,
        "rocAuc": 0.9782175451666977,
        "averagePrecision": 0.7255781989531752
      }
    },
    {
      "city": "Patna",
      "cohort": "additional",
      "baseline": {
        "samples": 10667,
        "positiveCases": 334,
        "mae": 705.7688226670317,
        "rmse": 869.0618585657166,
        "r2": 0.555648760663018,
        "precision": 0.40173053152039556,
        "recall": 0.9730538922155688,
        "f1": 0.5686789151356081,
        "brierScore": 0.015016020590462661,
        "rocAuc": 0.9875832386325771,
        "averagePrecision": 0.7054419118827605
      },
      "expanded": {
        "samples": 10667,
        "positiveCases": 334,
        "mae": 523.4730811312027,
        "rmse": 665.8467849794806,
        "r2": 0.7391603372569135,
        "precision": 0.5179856115107914,
        "recall": 0.8622754491017964,
        "f1": 0.647191011235955,
        "brierScore": 0.015920872654968107,
        "rocAuc": 0.9870835605475394,
        "averagePrecision": 0.7079055726202182
      }
    },
    {
      "city": "Varanasi",
      "cohort": "original",
      "baseline": {
        "samples": 8683,
        "positiveCases": 562,
        "mae": 464.01257477950406,
        "rmse": 591.2955758938815,
        "r2": 0.7660317678341346,
        "precision": 0.5584944048830112,
        "recall": 0.9768683274021353,
        "f1": 0.7106796116504854,
        "brierScore": 0.021446046674344146,
        "rocAuc": 0.9888445491478751,
        "averagePrecision": 0.8567481474818727
      },
      "expanded": {
        "samples": 8683,
        "positiveCases": 562,
        "mae": 467.8291399528526,
        "rmse": 595.028850026352,
        "r2": 0.7630680217855192,
        "precision": 0.5580448065173116,
        "recall": 0.9750889679715302,
        "f1": 0.7098445595854922,
        "brierScore": 0.02268140217921484,
        "rocAuc": 0.9872857198572657,
        "averagePrecision": 0.8361040625071966
      }
    }
  ],
  "stations": [
    {
      "city": "Amritsar",
      "state_or_union_territory": "Punjab",
      "station": "42071099999",
      "station_name": "AMRITSAR",
      "latitude": 31.71,
      "longitude": 74.797,
      "elevation_m": 230.4,
      "station_record_begin": "19730101",
      "station_record_end": "20250824",
      "cohort": "original_5",
      "raw_observations": 87725,
      "cleaned_observations": 75139,
      "low_visibility_observations_below_1000m": 7020,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:30:00+00:00",
      "median_observation_interval_minutes": 30.0,
      "years": [
        {
          "city": "Amritsar",
          "station": "42071099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 18714,
          "cleaned_rows": 15942,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2670,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 18606,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 18606,
                "5": 85,
                "2": 20,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 18615,
              "missing_sentinel": 8,
              "quality_flags": {
                "1": 18615,
                "5": 85,
                "9": 8,
                "2": 6
              }
            },
            "wind_speed": {
              "valid_flag_1": 18702,
              "missing_sentinel": 12,
              "quality_flags": {
                "1": 18702,
                "9": 12
              }
            },
            "pressure": {
              "valid_flag_1": 2847,
              "missing_sentinel": 15862,
              "quality_flags": {
                "9": 15862,
                "1": 2847,
                "2": 5
              }
            },
            "visibility": {
              "valid_flag_1": 18714,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 18714
              }
            }
          }
        },
        {
          "city": "Amritsar",
          "station": "42071099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 19210,
          "cleaned_rows": 16445,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2721,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19176,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 19176,
                "2": 15,
                "5": 12,
                "9": 7
              }
            },
            "dew_point": {
              "valid_flag_1": 19176,
              "missing_sentinel": 8,
              "quality_flags": {
                "1": 19176,
                "2": 14,
                "5": 12,
                "9": 8
              }
            },
            "wind_speed": {
              "valid_flag_1": 19203,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 19203,
                "9": 6,
                "2": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2838,
              "missing_sentinel": 16372,
              "quality_flags": {
                "9": 16372,
                "1": 2838
              }
            },
            "visibility": {
              "valid_flag_1": 19209,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 19209,
                "5": 1
              }
            }
          }
        },
        {
          "city": "Amritsar",
          "station": "42071099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 19022,
          "cleaned_rows": 16346,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2655,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19010,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 19010,
                "2": 10,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 19012,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 19012,
                "9": 5,
                "2": 5
              }
            },
            "wind_speed": {
              "valid_flag_1": 19014,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 19014,
                "9": 5,
                "2": 3
              }
            },
            "pressure": {
              "valid_flag_1": 2815,
              "missing_sentinel": 16205,
              "quality_flags": {
                "9": 16205,
                "1": 2815,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 19021,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 19021,
                "9": 1
              }
            }
          }
        },
        {
          "city": "Amritsar",
          "station": "42071099999",
          "year": 2024,
          "status": "downloaded",
          "raw_rows": 18210,
          "cleaned_rows": 15645,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2528,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 18181,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 18181,
                "2": 13,
                "5": 12,
                "9": 4
              }
            },
            "dew_point": {
              "valid_flag_1": 18192,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 18192,
                "5": 12,
                "9": 4,
                "2": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 18199,
              "missing_sentinel": 11,
              "quality_flags": {
                "1": 18199,
                "9": 11
              }
            },
            "pressure": {
              "valid_flag_1": 2729,
              "missing_sentinel": 15480,
              "quality_flags": {
                "9": 15480,
                "1": 2729,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 18206,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 18206,
                "5": 3,
                "9": 1
              }
            }
          }
        },
        {
          "city": "Amritsar",
          "station": "42071099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 12569,
          "cleaned_rows": 10761,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1788,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 12558,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 12558,
                "2": 8,
                "5": 2,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 12561,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 12561,
                "2": 6,
                "5": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 12561,
              "missing_sentinel": 8,
              "quality_flags": {
                "1": 12561,
                "9": 8
              }
            },
            "pressure": {
              "valid_flag_1": 1856,
              "missing_sentinel": 10713,
              "quality_flags": {
                "9": 10713,
                "1": 1856
              }
            },
            "visibility": {
              "valid_flag_1": 12569,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 12569
              }
            }
          }
        }
      ]
    },
    {
      "city": "Ludhiana",
      "state_or_union_territory": "Punjab",
      "station": "42099099999",
      "station_name": "LUDHIANA",
      "latitude": 30.867,
      "longitude": 75.933,
      "elevation_m": 255.0,
      "station_record_begin": "19730101",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 6504,
      "cleaned_observations": 6450,
      "low_visibility_observations_below_1000m": 539,
      "first_observation": "2021-01-01T03:00:00+00:00",
      "last_observation": "2025-08-24T12:00:00+00:00",
      "median_observation_interval_minutes": 180.0,
      "years": [
        {
          "city": "Ludhiana",
          "station": "42099099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 1422,
          "cleaned_rows": 1407,
          "first_observation": "2021-01-01T03:00:00+00:00",
          "last_observation": "2021-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1412,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1412,
                "2": 9,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 1416,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1416,
                "2": 5,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 1422,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1422
              }
            },
            "pressure": {
              "valid_flag_1": 1418,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 1418,
                "9": 2,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 1422,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1422
              }
            }
          }
        },
        {
          "city": "Ludhiana",
          "station": "42099099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 1451,
          "cleaned_rows": 1441,
          "first_observation": "2022-01-01T03:00:00+00:00",
          "last_observation": "2022-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1442,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1442,
                "2": 8,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 1450,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1450,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 1450,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1450,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1449,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 1449,
                "9": 2
              }
            },
            "visibility": {
              "valid_flag_1": 1451,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1451
              }
            }
          }
        },
        {
          "city": "Ludhiana",
          "station": "42099099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 1413,
          "cleaned_rows": 1402,
          "first_observation": "2023-01-01T03:00:00+00:00",
          "last_observation": "2023-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1407,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1407,
                "2": 5,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 1409,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1409,
                "2": 3,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 1412,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1412,
                "2": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1413,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1413
              }
            },
            "visibility": {
              "valid_flag_1": 1413,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1413
              }
            }
          }
        },
        {
          "city": "Ludhiana",
          "station": "42099099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 1325,
          "cleaned_rows": 1311,
          "first_observation": "2024-01-01T03:00:00+00:00",
          "last_observation": "2024-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1314,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1314,
                "2": 10,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 1321,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1321,
                "2": 3,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 1325,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1325
              }
            },
            "pressure": {
              "valid_flag_1": 1321,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 1321,
                "9": 3,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 1325,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1325
              }
            }
          }
        },
        {
          "city": "Ludhiana",
          "station": "42099099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 893,
          "cleaned_rows": 889,
          "first_observation": "2025-01-01T03:00:00+00:00",
          "last_observation": "2025-08-24T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 890,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 890,
                "2": 2,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 892,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 892,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 893,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 893
              }
            },
            "pressure": {
              "valid_flag_1": 892,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 892,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 893,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 893
              }
            }
          }
        }
      ]
    },
    {
      "city": "Patiala",
      "state_or_union_territory": "Punjab",
      "station": "42101099999",
      "station_name": "PATIALA",
      "latitude": 30.333,
      "longitude": 76.467,
      "elevation_m": 251.0,
      "station_record_begin": "19730101",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 13148,
      "cleaned_observations": 13071,
      "low_visibility_observations_below_1000m": 856,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T18:00:00+00:00",
      "median_observation_interval_minutes": 180.0,
      "years": [
        {
          "city": "Patiala",
          "station": "42101099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 2834,
          "cleaned_rows": 2807,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2810,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2810,
                "2": 23,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 2832,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2832,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2833,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2833,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2832,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2832,
                "2": 1,
                "9": 1
              }
            },
            "visibility": {
              "valid_flag_1": 2834,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2834
              }
            }
          }
        },
        {
          "city": "Patiala",
          "station": "42101099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 2865,
          "cleaned_rows": 2843,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2850,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2850,
                "2": 15
              }
            },
            "dew_point": {
              "valid_flag_1": 2858,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 2858,
                "9": 5,
                "2": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2865,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2865
              }
            },
            "pressure": {
              "valid_flag_1": 2865,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2865
              }
            },
            "visibility": {
              "valid_flag_1": 2865,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2865
              }
            }
          }
        },
        {
          "city": "Patiala",
          "station": "42101099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 2827,
          "cleaned_rows": 2821,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2822,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2822,
                "2": 5
              }
            },
            "dew_point": {
              "valid_flag_1": 2826,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2826,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 2827,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2827
              }
            },
            "pressure": {
              "valid_flag_1": 2823,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 2823,
                "9": 3,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 2827,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2827
              }
            }
          }
        },
        {
          "city": "Patiala",
          "station": "42101099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 2755,
          "cleaned_rows": 2739,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2739,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 2739,
                "2": 12,
                "9": 4
              }
            },
            "dew_point": {
              "valid_flag_1": 2755,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2755
              }
            },
            "wind_speed": {
              "valid_flag_1": 2755,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2755
              }
            },
            "pressure": {
              "valid_flag_1": 2753,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2753,
                "9": 2
              }
            },
            "visibility": {
              "valid_flag_1": 2755,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2755
              }
            }
          }
        },
        {
          "city": "Patiala",
          "station": "42101099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 1867,
          "cleaned_rows": 1861,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T18:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1861,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1861,
                "2": 5,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 1867,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1867
              }
            },
            "wind_speed": {
              "valid_flag_1": 1866,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1866,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1867,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1867
              }
            },
            "visibility": {
              "valid_flag_1": 1867,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1867
              }
            }
          }
        }
      ]
    },
    {
      "city": "Ambala",
      "state_or_union_territory": "Haryana",
      "station": "42103099999",
      "station_name": "AMBALA",
      "latitude": 30.383,
      "longitude": 76.767,
      "elevation_m": 272.0,
      "station_record_begin": "19440101",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 13162,
      "cleaned_observations": 13119,
      "low_visibility_observations_below_1000m": 817,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:00:00+00:00",
      "median_observation_interval_minutes": 180.0,
      "years": [
        {
          "city": "Ambala",
          "station": "42103099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 2846,
          "cleaned_rows": 2834,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2835,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 2835,
                "2": 8,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 2845,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2845,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 2844,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2844,
                "9": 2
              }
            },
            "pressure": {
              "valid_flag_1": 2834,
              "missing_sentinel": 8,
              "quality_flags": {
                "1": 2834,
                "9": 8,
                "2": 4
              }
            },
            "visibility": {
              "valid_flag_1": 2846,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2846
              }
            }
          }
        },
        {
          "city": "Ambala",
          "station": "42103099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 2879,
          "cleaned_rows": 2876,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2878,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2878,
                "2": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 2877,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2877,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2879,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2879
              }
            },
            "pressure": {
              "valid_flag_1": 2874,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 2874,
                "9": 4,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 2879,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2879
              }
            }
          }
        },
        {
          "city": "Ambala",
          "station": "42103099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 2859,
          "cleaned_rows": 2855,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T18:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2857,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2857,
                "2": 1,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 2857,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2857,
                "2": 1,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 2859,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2859
              }
            },
            "pressure": {
              "valid_flag_1": 2845,
              "missing_sentinel": 13,
              "quality_flags": {
                "1": 2845,
                "9": 13,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 2859,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2859
              }
            }
          }
        },
        {
          "city": "Ambala",
          "station": "42103099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 2724,
          "cleaned_rows": 2712,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2716,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 2716,
                "2": 5,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 2720,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2720,
                "9": 2,
                "2": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2722,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2722,
                "9": 2
              }
            },
            "pressure": {
              "valid_flag_1": 2712,
              "missing_sentinel": 10,
              "quality_flags": {
                "1": 2712,
                "9": 10,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 2724,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2724
              }
            }
          }
        },
        {
          "city": "Ambala",
          "station": "42103099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 1854,
          "cleaned_rows": 1842,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1845,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 1845,
                "2": 6,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 1849,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 1849,
                "9": 4,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 1853,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1853,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1847,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 1847,
                "9": 5,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 1854,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1854
              }
            }
          }
        }
      ]
    },
    {
      "city": "Chandigarh",
      "state_or_union_territory": "Chandigarh (UT)",
      "station": "42105099999",
      "station_name": "CHANDIGARH(IAFB)",
      "latitude": 30.733,
      "longitude": 76.883,
      "elevation_m": 347.0,
      "station_record_begin": "19740101",
      "station_record_end": "20250824",
      "cohort": "original_5",
      "raw_observations": 13085,
      "cleaned_observations": 12945,
      "low_visibility_observations_below_1000m": 559,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:00:00+00:00",
      "median_observation_interval_minutes": 180.0,
      "years": [
        {
          "city": "Chandigarh",
          "station": "42105099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 2853,
          "cleaned_rows": 2807,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2811,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2811,
                "2": 40,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 2848,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2848,
                "2": 3,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2853,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2853
              }
            },
            "pressure": {
              "valid_flag_1": 2848,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 2848,
                "9": 4,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 2853,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2853
              }
            }
          }
        },
        {
          "city": "Chandigarh",
          "station": "42105099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 2873,
          "cleaned_rows": 2850,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2854,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2854,
                "2": 19
              }
            },
            "dew_point": {
              "valid_flag_1": 2869,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2869,
                "2": 2,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2873,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2873
              }
            },
            "pressure": {
              "valid_flag_1": 2870,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2870,
                "9": 2,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 2873,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2873
              }
            }
          }
        },
        {
          "city": "Chandigarh",
          "station": "42105099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 2813,
          "cleaned_rows": 2794,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2796,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2796,
                "2": 16,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 2811,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2811,
                "9": 1,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 2812,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2812,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2810,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 2810,
                "9": 3
              }
            },
            "visibility": {
              "valid_flag_1": 2813,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2813
              }
            }
          }
        },
        {
          "city": "Chandigarh",
          "station": "42105099999",
          "year": 2024,
          "status": "downloaded",
          "raw_rows": 2714,
          "cleaned_rows": 2675,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2682,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2682,
                "2": 31,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 2706,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 2706,
                "2": 5,
                "9": 3
              }
            },
            "wind_speed": {
              "valid_flag_1": 2713,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2713,
                "5": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2706,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 2706,
                "9": 7,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 2714,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2714
              }
            }
          }
        },
        {
          "city": "Chandigarh",
          "station": "42105099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 1832,
          "cleaned_rows": 1819,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1820,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1820,
                "2": 12
              }
            },
            "dew_point": {
              "valid_flag_1": 1831,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1831,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 1832,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1832
              }
            },
            "pressure": {
              "valid_flag_1": 1830,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1830,
                "9": 1,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 1832,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1832
              }
            }
          }
        }
      ]
    },
    {
      "city": "Hisar",
      "state_or_union_territory": "Haryana",
      "station": "42131099999",
      "station_name": "HISAR",
      "latitude": 29.179,
      "longitude": 75.755,
      "elevation_m": 213.4,
      "station_record_begin": "19440101",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 12984,
      "cleaned_observations": 12697,
      "low_visibility_observations_below_1000m": 552,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:00:00+00:00",
      "median_observation_interval_minutes": 180.0,
      "years": [
        {
          "city": "Hisar",
          "station": "42131099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 2859,
          "cleaned_rows": 2779,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2788,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2788,
                "2": 69,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 2849,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 2849,
                "9": 5,
                "2": 5
              }
            },
            "wind_speed": {
              "valid_flag_1": 2858,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2858,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2848,
              "missing_sentinel": 11,
              "quality_flags": {
                "1": 2848,
                "9": 11
              }
            },
            "visibility": {
              "valid_flag_1": 2859,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2859
              }
            }
          }
        },
        {
          "city": "Hisar",
          "station": "42131099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 2822,
          "cleaned_rows": 2760,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2764,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2764,
                "2": 57,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 2818,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2818,
                "2": 3,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 2822,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2822
              }
            },
            "pressure": {
              "valid_flag_1": 2807,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 2807,
                "2": 8,
                "9": 7
              }
            },
            "visibility": {
              "valid_flag_1": 2822,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2822
              }
            }
          }
        },
        {
          "city": "Hisar",
          "station": "42131099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 2791,
          "cleaned_rows": 2739,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2742,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 2742,
                "2": 45,
                "9": 4
              }
            },
            "dew_point": {
              "valid_flag_1": 2788,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2788,
                "9": 2,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 2789,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2789,
                "9": 2
              }
            },
            "pressure": {
              "valid_flag_1": 2775,
              "missing_sentinel": 12,
              "quality_flags": {
                "1": 2775,
                "9": 12,
                "2": 4
              }
            },
            "visibility": {
              "valid_flag_1": 2791,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2791
              }
            }
          }
        },
        {
          "city": "Hisar",
          "station": "42131099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 2703,
          "cleaned_rows": 2655,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 2658,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2658,
                "2": 44,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 2699,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 2699,
                "2": 2,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2702,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2702,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2698,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 2698,
                "9": 5
              }
            },
            "visibility": {
              "valid_flag_1": 2703,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2703
              }
            }
          }
        },
        {
          "city": "Hisar",
          "station": "42131099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 1809,
          "cleaned_rows": 1764,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1767,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 1767,
                "2": 40,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 1805,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1805,
                "2": 3,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 1808,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1808,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1798,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 1798,
                "9": 7,
                "2": 4
              }
            },
            "visibility": {
              "valid_flag_1": 1809,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1809
              }
            }
          }
        }
      ]
    },
    {
      "city": "Delhi",
      "state_or_union_territory": "Delhi (NCT)",
      "station": "42181099999",
      "station_name": "INDIRA GANDHI INTL",
      "latitude": 28.567,
      "longitude": 77.103,
      "elevation_m": 236.8,
      "station_record_begin": "19750307",
      "station_record_end": "20250824",
      "cohort": "original_5",
      "raw_observations": 92207,
      "cleaned_observations": 78865,
      "low_visibility_observations_below_1000m": 5080,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:30:00+00:00",
      "median_observation_interval_minutes": 30.0,
      "years": [
        {
          "city": "Delhi",
          "station": "42181099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 19818,
          "cleaned_rows": 16896,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2814,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19787,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 19787,
                "2": 14,
                "5": 11,
                "9": 6
              }
            },
            "dew_point": {
              "valid_flag_1": 19619,
              "missing_sentinel": 84,
              "quality_flags": {
                "1": 19619,
                "2": 104,
                "9": 84,
                "5": 11
              }
            },
            "wind_speed": {
              "valid_flag_1": 19812,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 19812,
                "9": 6
              }
            },
            "pressure": {
              "valid_flag_1": 2847,
              "missing_sentinel": 16962,
              "quality_flags": {
                "9": 16962,
                "1": 2847,
                "2": 9
              }
            },
            "visibility": {
              "valid_flag_1": 19818,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 19818
              }
            }
          }
        },
        {
          "city": "Delhi",
          "station": "42181099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 20006,
          "cleaned_rows": 17072,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2831,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19985,
              "missing_sentinel": 14,
              "quality_flags": {
                "1": 19985,
                "9": 14,
                "2": 6,
                "5": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 19613,
              "missing_sentinel": 291,
              "quality_flags": {
                "1": 19613,
                "9": 291,
                "2": 101,
                "5": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 19983,
              "missing_sentinel": 20,
              "quality_flags": {
                "1": 19983,
                "9": 20,
                "2": 3
              }
            },
            "pressure": {
              "valid_flag_1": 2872,
              "missing_sentinel": 17132,
              "quality_flags": {
                "9": 17132,
                "1": 2872,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 20001,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 20001,
                "5": 4,
                "9": 1
              }
            }
          }
        },
        {
          "city": "Delhi",
          "station": "42181099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 19919,
          "cleaned_rows": 17085,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2801,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19895,
              "missing_sentinel": 9,
              "quality_flags": {
                "1": 19895,
                "2": 11,
                "9": 9,
                "5": 4
              }
            },
            "dew_point": {
              "valid_flag_1": 19867,
              "missing_sentinel": 28,
              "quality_flags": {
                "1": 19867,
                "9": 28,
                "2": 20,
                "5": 4
              }
            },
            "wind_speed": {
              "valid_flag_1": 19910,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 19910,
                "9": 7,
                "2": 2
              }
            },
            "pressure": {
              "valid_flag_1": 2839,
              "missing_sentinel": 17067,
              "quality_flags": {
                "9": 17067,
                "1": 2839,
                "2": 13
              }
            },
            "visibility": {
              "valid_flag_1": 19912,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 19912,
                "5": 7
              }
            }
          }
        },
        {
          "city": "Delhi",
          "station": "42181099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 19511,
          "cleaned_rows": 16740,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2742,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19503,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 19503,
                "2": 4,
                "9": 3,
                "5": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 19414,
              "missing_sentinel": 56,
              "quality_flags": {
                "1": 19414,
                "9": 56,
                "2": 40,
                "5": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 19505,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 19505,
                "9": 5,
                "5": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2756,
              "missing_sentinel": 16753,
              "quality_flags": {
                "9": 16753,
                "1": 2756,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 19506,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 19506,
                "5": 5
              }
            }
          }
        },
        {
          "city": "Delhi",
          "station": "42181099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 12953,
          "cleaned_rows": 11072,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1835,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 12935,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 12935,
                "2": 17,
                "5": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 12783,
              "missing_sentinel": 121,
              "quality_flags": {
                "1": 12783,
                "9": 121,
                "2": 48,
                "5": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 12950,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 12950,
                "9": 3
              }
            },
            "pressure": {
              "valid_flag_1": 1847,
              "missing_sentinel": 11104,
              "quality_flags": {
                "9": 11104,
                "1": 1847,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 12952,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 12952,
                "5": 1
              }
            }
          }
        }
      ]
    },
    {
      "city": "Agra",
      "state_or_union_territory": "Uttar Pradesh",
      "station": "42260099999",
      "station_name": "AGRA",
      "latitude": 27.156,
      "longitude": 77.961,
      "elevation_m": 167.9,
      "station_record_begin": "19420824",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 3649,
      "cleaned_observations": 3216,
      "low_visibility_observations_below_1000m": 178,
      "first_observation": "2021-01-05T00:00:00+00:00",
      "last_observation": "2025-08-24T18:00:00+00:00",
      "median_observation_interval_minutes": 60.0,
      "years": [
        {
          "city": "Agra",
          "station": "42260099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 482,
          "cleaned_rows": 468,
          "first_observation": "2021-01-05T00:00:00+00:00",
          "last_observation": "2021-11-17T18:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 474,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 474,
                "5": 8
              }
            },
            "dew_point": {
              "valid_flag_1": 468,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 468,
                "9": 6,
                "5": 5,
                "2": 3
              }
            },
            "wind_speed": {
              "valid_flag_1": 479,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 479,
                "9": 3
              }
            },
            "pressure": {
              "valid_flag_1": 34,
              "missing_sentinel": 448,
              "quality_flags": {
                "9": 448,
                "1": 34
              }
            },
            "visibility": {
              "valid_flag_1": 479,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 479,
                "5": 3
              }
            }
          }
        },
        {
          "city": "Agra",
          "station": "42260099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 156,
          "cleaned_rows": 151,
          "first_observation": "2022-06-20T21:30:00+00:00",
          "last_observation": "2022-12-24T06:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 151,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 151,
                "5": 5
              }
            },
            "dew_point": {
              "valid_flag_1": 151,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 151,
                "5": 5
              }
            },
            "wind_speed": {
              "valid_flag_1": 156,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 156
              }
            },
            "pressure": {
              "valid_flag_1": 0,
              "missing_sentinel": 156,
              "quality_flags": {
                "9": 156
              }
            },
            "visibility": {
              "valid_flag_1": 156,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 156
              }
            }
          }
        },
        {
          "city": "Agra",
          "station": "42260099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 565,
          "cleaned_rows": 499,
          "first_observation": "2023-01-02T18:00:00+00:00",
          "last_observation": "2023-12-31T12:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 500,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 500,
                "5": 63,
                "2": 1,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 500,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 500,
                "5": 63,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 565,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 565
              }
            },
            "pressure": {
              "valid_flag_1": 0,
              "missing_sentinel": 565,
              "quality_flags": {
                "9": 565
              }
            },
            "visibility": {
              "valid_flag_1": 565,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 565
              }
            }
          }
        },
        {
          "city": "Agra",
          "station": "42260099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 2156,
          "cleaned_rows": 1810,
          "first_observation": "2024-01-01T01:00:00+00:00",
          "last_observation": "2024-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 14,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1827,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1827,
                "5": 322,
                "2": 6,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 1830,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 1830,
                "5": 322,
                "9": 2,
                "2": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 2156,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 2156
              }
            },
            "pressure": {
              "valid_flag_1": 535,
              "missing_sentinel": 1621,
              "quality_flags": {
                "9": 1621,
                "1": 535
              }
            },
            "visibility": {
              "valid_flag_1": 2155,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 2155,
                "9": 1
              }
            }
          }
        },
        {
          "city": "Agra",
          "station": "42260099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 290,
          "cleaned_rows": 288,
          "first_observation": "2025-01-01T18:00:00+00:00",
          "last_observation": "2025-08-24T18:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 289,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 289,
                "2": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 290,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 290
              }
            },
            "wind_speed": {
              "valid_flag_1": 290,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 290
              }
            },
            "pressure": {
              "valid_flag_1": 274,
              "missing_sentinel": 16,
              "quality_flags": {
                "1": 274,
                "9": 16
              }
            },
            "visibility": {
              "valid_flag_1": 290,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 290
              }
            }
          }
        }
      ]
    },
    {
      "city": "Kanpur",
      "state_or_union_territory": "Uttar Pradesh",
      "station": "42367099999",
      "station_name": "KANPUR CHAKERI",
      "latitude": 26.404,
      "longitude": 80.41,
      "elevation_m": 123.4,
      "station_record_begin": "19440101",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 2800,
      "cleaned_observations": 2790,
      "low_visibility_observations_below_1000m": 122,
      "first_observation": "2021-01-01T03:00:00+00:00",
      "last_observation": "2025-08-24T12:00:00+00:00",
      "median_observation_interval_minutes": 900.0,
      "years": [
        {
          "city": "Kanpur",
          "station": "42367099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 698,
          "cleaned_rows": 697,
          "first_observation": "2021-01-01T03:00:00+00:00",
          "last_observation": "2021-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 697,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 697,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 698,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 698
              }
            },
            "wind_speed": {
              "valid_flag_1": 698,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 698
              }
            },
            "pressure": {
              "valid_flag_1": 697,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 697,
                "9": 1
              }
            },
            "visibility": {
              "valid_flag_1": 698,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 698
              }
            }
          }
        },
        {
          "city": "Kanpur",
          "station": "42367099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 443,
          "cleaned_rows": 442,
          "first_observation": "2022-01-01T03:00:00+00:00",
          "last_observation": "2022-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 442,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 442,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 443,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 443
              }
            },
            "wind_speed": {
              "valid_flag_1": 443,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 443
              }
            },
            "pressure": {
              "valid_flag_1": 443,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 443
              }
            },
            "visibility": {
              "valid_flag_1": 443,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 443
              }
            }
          }
        },
        {
          "city": "Kanpur",
          "station": "42367099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 674,
          "cleaned_rows": 669,
          "first_observation": "2023-01-01T03:00:00+00:00",
          "last_observation": "2023-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 670,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 670,
                "9": 4
              }
            },
            "dew_point": {
              "valid_flag_1": 673,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 673,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 673,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 673,
                "2": 1
              }
            },
            "pressure": {
              "valid_flag_1": 674,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 674
              }
            },
            "visibility": {
              "valid_flag_1": 674,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 674
              }
            }
          }
        },
        {
          "city": "Kanpur",
          "station": "42367099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 609,
          "cleaned_rows": 608,
          "first_observation": "2024-01-01T03:00:00+00:00",
          "last_observation": "2024-12-31T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 608,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 608,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 609,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 609
              }
            },
            "wind_speed": {
              "valid_flag_1": 609,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 609
              }
            },
            "pressure": {
              "valid_flag_1": 609,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 609
              }
            },
            "visibility": {
              "valid_flag_1": 609,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 609
              }
            }
          }
        },
        {
          "city": "Kanpur",
          "station": "42367099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 376,
          "cleaned_rows": 374,
          "first_observation": "2025-01-01T12:00:00+00:00",
          "last_observation": "2025-08-24T12:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 376,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 376
              }
            },
            "dew_point": {
              "valid_flag_1": 375,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 375,
                "9": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 375,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 375,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 376,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 376
              }
            },
            "visibility": {
              "valid_flag_1": 376,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 376
              }
            }
          }
        }
      ]
    },
    {
      "city": "Lucknow",
      "state_or_union_territory": "Uttar Pradesh",
      "station": "42369099999",
      "station_name": "LUCKNOW / CHAUDHARY CHARAN SINGH INTL",
      "latitude": 26.761,
      "longitude": 80.889,
      "elevation_m": 125.0,
      "station_record_begin": "19440101",
      "station_record_end": "20250824",
      "cohort": "original_5",
      "raw_observations": 86424,
      "cleaned_observations": 74142,
      "low_visibility_observations_below_1000m": 4529,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:30:00+00:00",
      "median_observation_interval_minutes": 30.0,
      "years": [
        {
          "city": "Lucknow",
          "station": "42369099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 19522,
          "cleaned_rows": 16578,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2716,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19278,
              "missing_sentinel": 9,
              "quality_flags": {
                "1": 19278,
                "5": 227,
                "9": 9,
                "2": 8
              }
            },
            "dew_point": {
              "valid_flag_1": 19281,
              "missing_sentinel": 13,
              "quality_flags": {
                "1": 19281,
                "5": 226,
                "9": 13,
                "6": 1,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 19494,
              "missing_sentinel": 28,
              "quality_flags": {
                "1": 19494,
                "9": 28
              }
            },
            "pressure": {
              "valid_flag_1": 2863,
              "missing_sentinel": 16659,
              "quality_flags": {
                "9": 16659,
                "1": 2863
              }
            },
            "visibility": {
              "valid_flag_1": 19511,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 19511,
                "9": 6,
                "5": 5
              }
            }
          }
        },
        {
          "city": "Lucknow",
          "station": "42369099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 19562,
          "cleaned_rows": 16718,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2705,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19419,
              "missing_sentinel": 8,
              "quality_flags": {
                "1": 19419,
                "5": 129,
                "9": 8,
                "2": 5,
                "6": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 19408,
              "missing_sentinel": 16,
              "quality_flags": {
                "1": 19408,
                "5": 130,
                "9": 16,
                "2": 8
              }
            },
            "wind_speed": {
              "valid_flag_1": 19547,
              "missing_sentinel": 14,
              "quality_flags": {
                "1": 19547,
                "9": 14,
                "2": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2853,
              "missing_sentinel": 16704,
              "quality_flags": {
                "9": 16704,
                "1": 2853,
                "2": 5
              }
            },
            "visibility": {
              "valid_flag_1": 19553,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 19553,
                "9": 6,
                "5": 3
              }
            }
          }
        },
        {
          "city": "Lucknow",
          "station": "42369099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 19552,
          "cleaned_rows": 16796,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2694,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19510,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 19510,
                "5": 30,
                "2": 9,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 19465,
              "missing_sentinel": 44,
              "quality_flags": {
                "1": 19465,
                "9": 44,
                "5": 30,
                "2": 13
              }
            },
            "wind_speed": {
              "valid_flag_1": 19527,
              "missing_sentinel": 25,
              "quality_flags": {
                "1": 19527,
                "9": 25
              }
            },
            "pressure": {
              "valid_flag_1": 2840,
              "missing_sentinel": 16709,
              "quality_flags": {
                "9": 16709,
                "1": 2840,
                "2": 3
              }
            },
            "visibility": {
              "valid_flag_1": 19540,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 19540,
                "9": 6,
                "5": 6
              }
            }
          }
        },
        {
          "city": "Lucknow",
          "station": "42369099999",
          "year": 2024,
          "status": "downloaded",
          "raw_rows": 16523,
          "cleaned_rows": 14349,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T22:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2064,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 16422,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 16422,
                "5": 90,
                "2": 6,
                "9": 5
              }
            },
            "dew_point": {
              "valid_flag_1": 16395,
              "missing_sentinel": 21,
              "quality_flags": {
                "1": 16395,
                "5": 90,
                "9": 21,
                "2": 17
              }
            },
            "wind_speed": {
              "valid_flag_1": 16512,
              "missing_sentinel": 11,
              "quality_flags": {
                "1": 16512,
                "9": 11
              }
            },
            "pressure": {
              "valid_flag_1": 2759,
              "missing_sentinel": 13764,
              "quality_flags": {
                "9": 13764,
                "1": 2759
              }
            },
            "visibility": {
              "valid_flag_1": 16514,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 16514,
                "5": 7,
                "9": 2
              }
            }
          }
        },
        {
          "city": "Lucknow",
          "station": "42369099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 11265,
          "cleaned_rows": 9701,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1522,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 11243,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 11243,
                "5": 14,
                "2": 7,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 11189,
              "missing_sentinel": 39,
              "quality_flags": {
                "1": 11189,
                "9": 39,
                "2": 23,
                "5": 14
              }
            },
            "wind_speed": {
              "valid_flag_1": 11264,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 11264,
                "5": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1817,
              "missing_sentinel": 9445,
              "quality_flags": {
                "9": 9445,
                "1": 1817,
                "2": 3
              }
            },
            "visibility": {
              "valid_flag_1": 11262,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 11262,
                "9": 3
              }
            }
          }
        }
      ]
    },
    {
      "city": "Gorakhpur",
      "state_or_union_territory": "Uttar Pradesh",
      "station": "42379099999",
      "station_name": "GORAKHPUR",
      "latitude": 26.74,
      "longitude": 83.45,
      "elevation_m": 78.9,
      "station_record_begin": "19440101",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 16384,
      "cleaned_observations": 15450,
      "low_visibility_observations_below_1000m": 749,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:00:00+00:00",
      "median_observation_interval_minutes": 180.0,
      "years": [
        {
          "city": "Gorakhpur",
          "station": "42379099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 3282,
          "cleaned_rows": 3245,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 0,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 3263,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 3263,
                "2": 9,
                "5": 8,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 3256,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 3256,
                "2": 14,
                "5": 8,
                "9": 4
              }
            },
            "wind_speed": {
              "valid_flag_1": 3279,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 3279,
                "9": 3
              }
            },
            "pressure": {
              "valid_flag_1": 2831,
              "missing_sentinel": 449,
              "quality_flags": {
                "1": 2831,
                "9": 449,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 3280,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 3280,
                "5": 2
              }
            }
          }
        },
        {
          "city": "Gorakhpur",
          "station": "42379099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 3029,
          "cleaned_rows": 2990,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 24,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 3025,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 3025,
                "9": 2,
                "2": 1,
                "5": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 3017,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 3017,
                "2": 8,
                "9": 3,
                "5": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 3027,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 3027,
                "9": 2
              }
            },
            "pressure": {
              "valid_flag_1": 2873,
              "missing_sentinel": 153,
              "quality_flags": {
                "1": 2873,
                "9": 153,
                "2": 3
              }
            },
            "visibility": {
              "valid_flag_1": 3029,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 3029
              }
            }
          }
        },
        {
          "city": "Gorakhpur",
          "station": "42379099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 3414,
          "cleaned_rows": 3221,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 142,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 3355,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 3355,
                "5": 58,
                "2": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 3347,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 3347,
                "5": 58,
                "2": 5,
                "9": 4
              }
            },
            "wind_speed": {
              "valid_flag_1": 3413,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 3413,
                "5": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2819,
              "missing_sentinel": 595,
              "quality_flags": {
                "1": 2819,
                "9": 595
              }
            },
            "visibility": {
              "valid_flag_1": 3414,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 3414
              }
            }
          }
        },
        {
          "city": "Gorakhpur",
          "station": "42379099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 4776,
          "cleaned_rows": 4115,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 391,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 4445,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 4445,
                "5": 327,
                "9": 2,
                "2": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 4430,
              "missing_sentinel": 10,
              "quality_flags": {
                "1": 4430,
                "5": 327,
                "9": 10,
                "2": 9
              }
            },
            "wind_speed": {
              "valid_flag_1": 4776,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 4776
              }
            },
            "pressure": {
              "valid_flag_1": 2756,
              "missing_sentinel": 2019,
              "quality_flags": {
                "1": 2756,
                "9": 2019,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 4776,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 4776
              }
            }
          }
        },
        {
          "city": "Gorakhpur",
          "station": "42379099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 1883,
          "cleaned_rows": 1879,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 1881,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 1881,
                "2": 1,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 1883,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1883
              }
            },
            "wind_speed": {
              "valid_flag_1": 1883,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1883
              }
            },
            "pressure": {
              "valid_flag_1": 1857,
              "missing_sentinel": 23,
              "quality_flags": {
                "1": 1857,
                "9": 23,
                "2": 3
              }
            },
            "visibility": {
              "valid_flag_1": 1883,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 1883
              }
            }
          }
        }
      ]
    },
    {
      "city": "Guwahati",
      "state_or_union_territory": "Assam",
      "station": "42410099999",
      "station_name": "GUWAHATI INTL / LOKPRIYA GOPINATH BORDOLOI INTL",
      "latitude": 26.106,
      "longitude": 91.586,
      "elevation_m": 49.4,
      "station_record_begin": "19440102",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 86660,
      "cleaned_observations": 74572,
      "low_visibility_observations_below_1000m": 516,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:30:00+00:00",
      "median_observation_interval_minutes": 30.0,
      "years": [
        {
          "city": "Guwahati",
          "station": "42410099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 18281,
          "cleaned_rows": 15726,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2519,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 18256,
              "missing_sentinel": 11,
              "quality_flags": {
                "1": 18256,
                "9": 11,
                "2": 9,
                "5": 5
              }
            },
            "dew_point": {
              "valid_flag_1": 18248,
              "missing_sentinel": 10,
              "quality_flags": {
                "1": 18248,
                "2": 18,
                "9": 10,
                "5": 5
              }
            },
            "wind_speed": {
              "valid_flag_1": 18268,
              "missing_sentinel": 12,
              "quality_flags": {
                "1": 18268,
                "9": 12,
                "2": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2835,
              "missing_sentinel": 15446,
              "quality_flags": {
                "9": 15446,
                "1": 2835
              }
            },
            "visibility": {
              "valid_flag_1": 18280,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 18280,
                "9": 1
              }
            }
          }
        },
        {
          "city": "Guwahati",
          "station": "42410099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 18980,
          "cleaned_rows": 16322,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2621,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 18969,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 18969,
                "5": 5,
                "2": 4,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 18966,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 18966,
                "9": 7,
                "5": 5,
                "2": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 18955,
              "missing_sentinel": 25,
              "quality_flags": {
                "1": 18955,
                "9": 25
              }
            },
            "pressure": {
              "valid_flag_1": 2862,
              "missing_sentinel": 16117,
              "quality_flags": {
                "9": 16117,
                "1": 2862,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 18980,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 18980
              }
            }
          }
        },
        {
          "city": "Guwahati",
          "station": "42410099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 18406,
          "cleaned_rows": 15845,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2510,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 18358,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 18358,
                "2": 32,
                "5": 10,
                "9": 6
              }
            },
            "dew_point": {
              "valid_flag_1": 18333,
              "missing_sentinel": 26,
              "quality_flags": {
                "1": 18333,
                "2": 37,
                "9": 26,
                "5": 10
              }
            },
            "wind_speed": {
              "valid_flag_1": 18389,
              "missing_sentinel": 16,
              "quality_flags": {
                "1": 18389,
                "9": 16,
                "2": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2835,
              "missing_sentinel": 15569,
              "quality_flags": {
                "9": 15569,
                "1": 2835,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 18406,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 18406
              }
            }
          }
        },
        {
          "city": "Guwahati",
          "station": "42410099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 18494,
          "cleaned_rows": 15943,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2529,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 18473,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 18473,
                "5": 8,
                "9": 7,
                "2": 6
              }
            },
            "dew_point": {
              "valid_flag_1": 18467,
              "missing_sentinel": 16,
              "quality_flags": {
                "1": 18467,
                "9": 16,
                "5": 8,
                "2": 3
              }
            },
            "wind_speed": {
              "valid_flag_1": 18488,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 18488,
                "9": 3,
                "2": 2,
                "5": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2759,
              "missing_sentinel": 15731,
              "quality_flags": {
                "9": 15731,
                "1": 2759,
                "2": 4
              }
            },
            "visibility": {
              "valid_flag_1": 18486,
              "missing_sentinel": 8,
              "quality_flags": {
                "1": 18486,
                "9": 8
              }
            }
          }
        },
        {
          "city": "Guwahati",
          "station": "42410099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 12499,
          "cleaned_rows": 10736,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1744,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 12480,
              "missing_sentinel": 9,
              "quality_flags": {
                "1": 12480,
                "9": 9,
                "2": 7,
                "5": 2,
                "6": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 12484,
              "missing_sentinel": 10,
              "quality_flags": {
                "1": 12484,
                "9": 10,
                "5": 3,
                "2": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 12498,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 12498,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1853,
              "missing_sentinel": 10645,
              "quality_flags": {
                "9": 10645,
                "1": 1853,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 12498,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 12498,
                "9": 1
              }
            }
          }
        }
      ]
    },
    {
      "city": "Varanasi",
      "state_or_union_territory": "Uttar Pradesh",
      "station": "42479099999",
      "station_name": "LAL BAHADUR SHASTRI VARANASI INTL",
      "latitude": 25.45,
      "longitude": 82.867,
      "elevation_m": 81.1,
      "station_record_begin": "19730101",
      "station_record_end": "20250824",
      "cohort": "original_5",
      "raw_observations": 78564,
      "cleaned_observations": 66222,
      "low_visibility_observations_below_1000m": 4261,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:00:00+00:00",
      "median_observation_interval_minutes": 30.0,
      "years": [
        {
          "city": "Varanasi",
          "station": "42479099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 15585,
          "cleaned_rows": 12858,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2613,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 15465,
              "missing_sentinel": 12,
              "quality_flags": {
                "1": 15465,
                "5": 101,
                "9": 12,
                "2": 7
              }
            },
            "dew_point": {
              "valid_flag_1": 15456,
              "missing_sentinel": 21,
              "quality_flags": {
                "1": 15456,
                "5": 101,
                "9": 21,
                "2": 7
              }
            },
            "wind_speed": {
              "valid_flag_1": 15536,
              "missing_sentinel": 49,
              "quality_flags": {
                "1": 15536,
                "9": 49
              }
            },
            "pressure": {
              "valid_flag_1": 2789,
              "missing_sentinel": 12796,
              "quality_flags": {
                "9": 12796,
                "1": 2789
              }
            },
            "visibility": {
              "valid_flag_1": 15528,
              "missing_sentinel": 41,
              "quality_flags": {
                "1": 15528,
                "9": 41,
                "5": 16
              }
            }
          }
        },
        {
          "city": "Varanasi",
          "station": "42479099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 16671,
          "cleaned_rows": 13941,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T23:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2644,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 16582,
              "missing_sentinel": 10,
              "quality_flags": {
                "1": 16582,
                "5": 66,
                "2": 13,
                "9": 10
              }
            },
            "dew_point": {
              "valid_flag_1": 16586,
              "missing_sentinel": 16,
              "quality_flags": {
                "1": 16586,
                "5": 66,
                "9": 16,
                "2": 3
              }
            },
            "wind_speed": {
              "valid_flag_1": 16637,
              "missing_sentinel": 33,
              "quality_flags": {
                "1": 16637,
                "9": 33,
                "2": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2740,
              "missing_sentinel": 13929,
              "quality_flags": {
                "9": 13929,
                "1": 2740,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 16628,
              "missing_sentinel": 34,
              "quality_flags": {
                "1": 16628,
                "9": 34,
                "5": 9
              }
            }
          }
        },
        {
          "city": "Varanasi",
          "station": "42479099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 18121,
          "cleaned_rows": 15256,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2655,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 17889,
              "missing_sentinel": 14,
              "quality_flags": {
                "1": 17889,
                "5": 209,
                "9": 14,
                "2": 9
              }
            },
            "dew_point": {
              "valid_flag_1": 17899,
              "missing_sentinel": 12,
              "quality_flags": {
                "1": 17899,
                "5": 209,
                "9": 12,
                "2": 1
              }
            },
            "wind_speed": {
              "valid_flag_1": 18030,
              "missing_sentinel": 90,
              "quality_flags": {
                "1": 18030,
                "9": 90,
                "5": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2767,
              "missing_sentinel": 15354,
              "quality_flags": {
                "9": 15354,
                "1": 2767
              }
            },
            "visibility": {
              "valid_flag_1": 17960,
              "missing_sentinel": 147,
              "quality_flags": {
                "1": 17960,
                "9": 147,
                "5": 14
              }
            }
          }
        },
        {
          "city": "Varanasi",
          "station": "42479099999",
          "year": 2024,
          "status": "downloaded",
          "raw_rows": 18146,
          "cleaned_rows": 15484,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2564,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 18053,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 18053,
                "5": 76,
                "2": 12,
                "9": 5
              }
            },
            "dew_point": {
              "valid_flag_1": 18045,
              "missing_sentinel": 12,
              "quality_flags": {
                "1": 18045,
                "5": 76,
                "2": 13,
                "9": 12
              }
            },
            "wind_speed": {
              "valid_flag_1": 18108,
              "missing_sentinel": 38,
              "quality_flags": {
                "1": 18108,
                "9": 38
              }
            },
            "pressure": {
              "valid_flag_1": 2753,
              "missing_sentinel": 15392,
              "quality_flags": {
                "9": 15392,
                "1": 2753,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 18101,
              "missing_sentinel": 28,
              "quality_flags": {
                "1": 18101,
                "9": 28,
                "5": 17
              }
            }
          }
        },
        {
          "city": "Varanasi",
          "station": "42479099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 10041,
          "cleaned_rows": 8683,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1321,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 10000,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 10000,
                "5": 27,
                "2": 11,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 10006,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 10006,
                "5": 27,
                "9": 6,
                "2": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 10022,
              "missing_sentinel": 19,
              "quality_flags": {
                "1": 10022,
                "9": 19
              }
            },
            "pressure": {
              "valid_flag_1": 1853,
              "missing_sentinel": 8187,
              "quality_flags": {
                "9": 8187,
                "1": 1853,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 10023,
              "missing_sentinel": 11,
              "quality_flags": {
                "1": 10023,
                "9": 11,
                "5": 7
              }
            }
          }
        }
      ]
    },
    {
      "city": "Patna",
      "state_or_union_territory": "Bihar",
      "station": "42492099999",
      "station_name": "JAI PRAKASH NARAYAN INTL PATNA",
      "latitude": 25.591,
      "longitude": 85.088,
      "elevation_m": 51.8,
      "station_record_begin": "19440101",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 92270,
      "cleaned_observations": 78918,
      "low_visibility_observations_below_1000m": 2787,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:30:00+00:00",
      "median_observation_interval_minutes": 30.0,
      "years": [
        {
          "city": "Patna",
          "station": "42492099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 20148,
          "cleaned_rows": 17162,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2852,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 20085,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 20085,
                "5": 35,
                "2": 27,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 19936,
              "missing_sentinel": 86,
              "quality_flags": {
                "1": 19936,
                "2": 91,
                "9": 86,
                "5": 35
              }
            },
            "wind_speed": {
              "valid_flag_1": 20124,
              "missing_sentinel": 24,
              "quality_flags": {
                "1": 20124,
                "9": 24
              }
            },
            "pressure": {
              "valid_flag_1": 2864,
              "missing_sentinel": 17272,
              "quality_flags": {
                "9": 17272,
                "1": 2864,
                "2": 12
              }
            },
            "visibility": {
              "valid_flag_1": 20146,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 20146,
                "9": 2
              }
            }
          }
        },
        {
          "city": "Patna",
          "station": "42492099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 20271,
          "cleaned_rows": 17334,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2873,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 20219,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 20219,
                "5": 45,
                "2": 4,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 20200,
              "missing_sentinel": 18,
              "quality_flags": {
                "1": 20200,
                "5": 45,
                "9": 18,
                "2": 8
              }
            },
            "wind_speed": {
              "valid_flag_1": 20253,
              "missing_sentinel": 13,
              "quality_flags": {
                "1": 20253,
                "9": 13,
                "5": 3,
                "2": 2
              }
            },
            "pressure": {
              "valid_flag_1": 2876,
              "missing_sentinel": 17393,
              "quality_flags": {
                "9": 17393,
                "1": 2876,
                "2": 2
              }
            },
            "visibility": {
              "valid_flag_1": 20259,
              "missing_sentinel": 11,
              "quality_flags": {
                "1": 20259,
                "9": 11,
                "5": 1
              }
            }
          }
        },
        {
          "city": "Patna",
          "station": "42492099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 20065,
          "cleaned_rows": 17173,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2819,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 20001,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 20001,
                "5": 42,
                "2": 19,
                "9": 3
              }
            },
            "dew_point": {
              "valid_flag_1": 19996,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 19996,
                "5": 42,
                "2": 22,
                "9": 5
              }
            },
            "wind_speed": {
              "valid_flag_1": 20045,
              "missing_sentinel": 20,
              "quality_flags": {
                "1": 20045,
                "9": 20
              }
            },
            "pressure": {
              "valid_flag_1": 2858,
              "missing_sentinel": 17202,
              "quality_flags": {
                "9": 17202,
                "1": 2858,
                "2": 5
              }
            },
            "visibility": {
              "valid_flag_1": 20051,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 20051,
                "5": 8,
                "9": 6
              }
            }
          }
        },
        {
          "city": "Patna",
          "station": "42492099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 19329,
          "cleaned_rows": 16582,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T23:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2696,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 19273,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 19273,
                "5": 46,
                "2": 6,
                "9": 4
              }
            },
            "dew_point": {
              "valid_flag_1": 19265,
              "missing_sentinel": 10,
              "quality_flags": {
                "1": 19265,
                "5": 46,
                "9": 10,
                "2": 8
              }
            },
            "wind_speed": {
              "valid_flag_1": 19327,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 19327,
                "9": 2
              }
            },
            "pressure": {
              "valid_flag_1": 2760,
              "missing_sentinel": 16569,
              "quality_flags": {
                "9": 16569,
                "1": 2760
              }
            },
            "visibility": {
              "valid_flag_1": 19323,
              "missing_sentinel": 5,
              "quality_flags": {
                "1": 19323,
                "9": 5,
                "5": 1
              }
            }
          }
        },
        {
          "city": "Patna",
          "station": "42492099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 12457,
          "cleaned_rows": 10667,
          "first_observation": "2025-01-01T00:00:00+00:00",
          "last_observation": "2025-08-24T21:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1731,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 12392,
              "missing_sentinel": 6,
              "quality_flags": {
                "1": 12392,
                "5": 58,
                "9": 6,
                "2": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 12370,
              "missing_sentinel": 17,
              "quality_flags": {
                "1": 12370,
                "5": 58,
                "9": 17,
                "2": 12
              }
            },
            "wind_speed": {
              "valid_flag_1": 12456,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 12456,
                "9": 1
              }
            },
            "pressure": {
              "valid_flag_1": 1841,
              "missing_sentinel": 10616,
              "quality_flags": {
                "9": 10616,
                "1": 1841
              }
            },
            "visibility": {
              "valid_flag_1": 12456,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 12456,
                "9": 1
              }
            }
          }
        }
      ]
    },
    {
      "city": "Gaya",
      "state_or_union_territory": "Bihar",
      "station": "42591099999",
      "station_name": "GAYA",
      "latitude": 24.744,
      "longitude": 84.951,
      "elevation_m": 115.8,
      "station_record_begin": "19421122",
      "station_record_end": "20250824",
      "cohort": "additional_10",
      "raw_observations": 57984,
      "cleaned_observations": 48057,
      "low_visibility_observations_below_1000m": 1509,
      "first_observation": "2021-01-01T00:00:00+00:00",
      "last_observation": "2025-08-24T21:00:00+00:00",
      "median_observation_interval_minutes": 60.0,
      "years": [
        {
          "city": "Gaya",
          "station": "42591099999",
          "year": 2021,
          "status": "downloaded",
          "raw_rows": 11450,
          "cleaned_rows": 10835,
          "first_observation": "2021-01-01T00:00:00+00:00",
          "last_observation": "2021-12-31T23:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 568,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 11422,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 11422,
                "5": 20,
                "2": 8
              }
            },
            "dew_point": {
              "valid_flag_1": 11412,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 11412,
                "5": 19,
                "2": 17,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 11443,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 11443,
                "9": 7
              }
            },
            "pressure": {
              "valid_flag_1": 578,
              "missing_sentinel": 10872,
              "quality_flags": {
                "9": 10872,
                "1": 578
              }
            },
            "visibility": {
              "valid_flag_1": 11447,
              "missing_sentinel": 3,
              "quality_flags": {
                "1": 11447,
                "9": 3
              }
            }
          }
        },
        {
          "city": "Gaya",
          "station": "42591099999",
          "year": 2022,
          "status": "downloaded",
          "raw_rows": 14132,
          "cleaned_rows": 11206,
          "first_observation": "2022-01-01T00:00:00+00:00",
          "last_observation": "2022-12-31T23:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2876,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 14086,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 14086,
                "5": 25,
                "2": 20,
                "9": 1
              }
            },
            "dew_point": {
              "valid_flag_1": 14087,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 14087,
                "5": 25,
                "2": 16,
                "9": 4
              }
            },
            "wind_speed": {
              "valid_flag_1": 14124,
              "missing_sentinel": 7,
              "quality_flags": {
                "1": 14124,
                "9": 7,
                "5": 1
              }
            },
            "pressure": {
              "valid_flag_1": 2900,
              "missing_sentinel": 11232,
              "quality_flags": {
                "9": 11232,
                "1": 2900
              }
            },
            "visibility": {
              "valid_flag_1": 14131,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 14131,
                "5": 1
              }
            }
          }
        },
        {
          "city": "Gaya",
          "station": "42591099999",
          "year": 2023,
          "status": "downloaded",
          "raw_rows": 13712,
          "cleaned_rows": 10866,
          "first_observation": "2023-01-01T00:00:00+00:00",
          "last_observation": "2023-12-31T23:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 2811,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 13674,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 13674,
                "5": 28,
                "2": 10
              }
            },
            "dew_point": {
              "valid_flag_1": 13682,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 13682,
                "5": 28,
                "9": 2
              }
            },
            "wind_speed": {
              "valid_flag_1": 13703,
              "missing_sentinel": 9,
              "quality_flags": {
                "1": 13703,
                "9": 9
              }
            },
            "pressure": {
              "valid_flag_1": 2849,
              "missing_sentinel": 10862,
              "quality_flags": {
                "9": 10862,
                "1": 2849,
                "2": 1
              }
            },
            "visibility": {
              "valid_flag_1": 13709,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 13709,
                "5": 2,
                "9": 1
              }
            }
          }
        },
        {
          "city": "Gaya",
          "station": "42591099999",
          "year": 2024,
          "status": "existing",
          "raw_rows": 10571,
          "cleaned_rows": 8619,
          "first_observation": "2024-01-01T00:00:00+00:00",
          "last_observation": "2024-12-31T12:30:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1908,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 10545,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 10545,
                "5": 17,
                "2": 7,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 10538,
              "missing_sentinel": 4,
              "quality_flags": {
                "1": 10538,
                "5": 17,
                "2": 12,
                "9": 4
              }
            },
            "wind_speed": {
              "valid_flag_1": 10560,
              "missing_sentinel": 11,
              "quality_flags": {
                "1": 10560,
                "9": 11
              }
            },
            "pressure": {
              "valid_flag_1": 1959,
              "missing_sentinel": 8612,
              "quality_flags": {
                "9": 8612,
                "1": 1959
              }
            },
            "visibility": {
              "valid_flag_1": 10564,
              "missing_sentinel": 0,
              "quality_flags": {
                "1": 10564,
                "5": 7
              }
            }
          }
        },
        {
          "city": "Gaya",
          "station": "42591099999",
          "year": 2025,
          "status": "downloaded",
          "raw_rows": 8119,
          "cleaned_rows": 6531,
          "first_observation": "2025-01-01T04:30:00+00:00",
          "last_observation": "2025-08-24T21:00:00+00:00",
          "missing_columns": [],
          "invalid_timestamps": 0,
          "duplicate_timestamps": 1566,
          "error": null,
          "field_availability": {
            "temperature": {
              "valid_flag_1": 8108,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 8108,
                "2": 5,
                "5": 4,
                "9": 2
              }
            },
            "dew_point": {
              "valid_flag_1": 8083,
              "missing_sentinel": 19,
              "quality_flags": {
                "1": 8083,
                "9": 19,
                "2": 13,
                "5": 4
              }
            },
            "wind_speed": {
              "valid_flag_1": 8117,
              "missing_sentinel": 2,
              "quality_flags": {
                "1": 8117,
                "9": 2
              }
            },
            "pressure": {
              "valid_flag_1": 1652,
              "missing_sentinel": 6467,
              "quality_flags": {
                "9": 6467,
                "1": 1652
              }
            },
            "visibility": {
              "valid_flag_1": 8118,
              "missing_sentinel": 1,
              "quality_flags": {
                "1": 8118,
                "9": 1
              }
            }
          }
        }
      ]
    }
  ],
  "quality": {
    "station_years": [
      {
        "city": "Delhi",
        "station": "42181099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 19818,
        "cleaned_rows": 16896,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2814,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19787,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 19787,
              "2": 14,
              "5": 11,
              "9": 6
            }
          },
          "dew_point": {
            "valid_flag_1": 19619,
            "missing_sentinel": 84,
            "quality_flags": {
              "1": 19619,
              "2": 104,
              "9": 84,
              "5": 11
            }
          },
          "wind_speed": {
            "valid_flag_1": 19812,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 19812,
              "9": 6
            }
          },
          "pressure": {
            "valid_flag_1": 2847,
            "missing_sentinel": 16962,
            "quality_flags": {
              "9": 16962,
              "1": 2847,
              "2": 9
            }
          },
          "visibility": {
            "valid_flag_1": 19818,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 19818
            }
          }
        }
      },
      {
        "city": "Delhi",
        "station": "42181099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 20006,
        "cleaned_rows": 17072,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2831,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19985,
            "missing_sentinel": 14,
            "quality_flags": {
              "1": 19985,
              "9": 14,
              "2": 6,
              "5": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 19613,
            "missing_sentinel": 291,
            "quality_flags": {
              "1": 19613,
              "9": 291,
              "2": 101,
              "5": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 19983,
            "missing_sentinel": 20,
            "quality_flags": {
              "1": 19983,
              "9": 20,
              "2": 3
            }
          },
          "pressure": {
            "valid_flag_1": 2872,
            "missing_sentinel": 17132,
            "quality_flags": {
              "9": 17132,
              "1": 2872,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 20001,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 20001,
              "5": 4,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Delhi",
        "station": "42181099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 19919,
        "cleaned_rows": 17085,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2801,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19895,
            "missing_sentinel": 9,
            "quality_flags": {
              "1": 19895,
              "2": 11,
              "9": 9,
              "5": 4
            }
          },
          "dew_point": {
            "valid_flag_1": 19867,
            "missing_sentinel": 28,
            "quality_flags": {
              "1": 19867,
              "9": 28,
              "2": 20,
              "5": 4
            }
          },
          "wind_speed": {
            "valid_flag_1": 19910,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 19910,
              "9": 7,
              "2": 2
            }
          },
          "pressure": {
            "valid_flag_1": 2839,
            "missing_sentinel": 17067,
            "quality_flags": {
              "9": 17067,
              "1": 2839,
              "2": 13
            }
          },
          "visibility": {
            "valid_flag_1": 19912,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 19912,
              "5": 7
            }
          }
        }
      },
      {
        "city": "Delhi",
        "station": "42181099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 19511,
        "cleaned_rows": 16740,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2742,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19503,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 19503,
              "2": 4,
              "9": 3,
              "5": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 19414,
            "missing_sentinel": 56,
            "quality_flags": {
              "1": 19414,
              "9": 56,
              "2": 40,
              "5": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 19505,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 19505,
              "9": 5,
              "5": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2756,
            "missing_sentinel": 16753,
            "quality_flags": {
              "9": 16753,
              "1": 2756,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 19506,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 19506,
              "5": 5
            }
          }
        }
      },
      {
        "city": "Delhi",
        "station": "42181099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 12953,
        "cleaned_rows": 11072,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1835,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 12935,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 12935,
              "2": 17,
              "5": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 12783,
            "missing_sentinel": 121,
            "quality_flags": {
              "1": 12783,
              "9": 121,
              "2": 48,
              "5": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 12950,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 12950,
              "9": 3
            }
          },
          "pressure": {
            "valid_flag_1": 1847,
            "missing_sentinel": 11104,
            "quality_flags": {
              "9": 11104,
              "1": 1847,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 12952,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 12952,
              "5": 1
            }
          }
        }
      },
      {
        "city": "Amritsar",
        "station": "42071099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 18714,
        "cleaned_rows": 15942,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2670,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 18606,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 18606,
              "5": 85,
              "2": 20,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 18615,
            "missing_sentinel": 8,
            "quality_flags": {
              "1": 18615,
              "5": 85,
              "9": 8,
              "2": 6
            }
          },
          "wind_speed": {
            "valid_flag_1": 18702,
            "missing_sentinel": 12,
            "quality_flags": {
              "1": 18702,
              "9": 12
            }
          },
          "pressure": {
            "valid_flag_1": 2847,
            "missing_sentinel": 15862,
            "quality_flags": {
              "9": 15862,
              "1": 2847,
              "2": 5
            }
          },
          "visibility": {
            "valid_flag_1": 18714,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 18714
            }
          }
        }
      },
      {
        "city": "Amritsar",
        "station": "42071099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 19210,
        "cleaned_rows": 16445,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2721,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19176,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 19176,
              "2": 15,
              "5": 12,
              "9": 7
            }
          },
          "dew_point": {
            "valid_flag_1": 19176,
            "missing_sentinel": 8,
            "quality_flags": {
              "1": 19176,
              "2": 14,
              "5": 12,
              "9": 8
            }
          },
          "wind_speed": {
            "valid_flag_1": 19203,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 19203,
              "9": 6,
              "2": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2838,
            "missing_sentinel": 16372,
            "quality_flags": {
              "9": 16372,
              "1": 2838
            }
          },
          "visibility": {
            "valid_flag_1": 19209,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 19209,
              "5": 1
            }
          }
        }
      },
      {
        "city": "Amritsar",
        "station": "42071099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 19022,
        "cleaned_rows": 16346,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2655,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19010,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 19010,
              "2": 10,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 19012,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 19012,
              "9": 5,
              "2": 5
            }
          },
          "wind_speed": {
            "valid_flag_1": 19014,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 19014,
              "9": 5,
              "2": 3
            }
          },
          "pressure": {
            "valid_flag_1": 2815,
            "missing_sentinel": 16205,
            "quality_flags": {
              "9": 16205,
              "1": 2815,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 19021,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 19021,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Amritsar",
        "station": "42071099999",
        "year": 2024,
        "status": "downloaded",
        "raw_rows": 18210,
        "cleaned_rows": 15645,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2528,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 18181,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 18181,
              "2": 13,
              "5": 12,
              "9": 4
            }
          },
          "dew_point": {
            "valid_flag_1": 18192,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 18192,
              "5": 12,
              "9": 4,
              "2": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 18199,
            "missing_sentinel": 11,
            "quality_flags": {
              "1": 18199,
              "9": 11
            }
          },
          "pressure": {
            "valid_flag_1": 2729,
            "missing_sentinel": 15480,
            "quality_flags": {
              "9": 15480,
              "1": 2729,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 18206,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 18206,
              "5": 3,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Amritsar",
        "station": "42071099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 12569,
        "cleaned_rows": 10761,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1788,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 12558,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 12558,
              "2": 8,
              "5": 2,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 12561,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 12561,
              "2": 6,
              "5": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 12561,
            "missing_sentinel": 8,
            "quality_flags": {
              "1": 12561,
              "9": 8
            }
          },
          "pressure": {
            "valid_flag_1": 1856,
            "missing_sentinel": 10713,
            "quality_flags": {
              "9": 10713,
              "1": 1856
            }
          },
          "visibility": {
            "valid_flag_1": 12569,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 12569
            }
          }
        }
      },
      {
        "city": "Chandigarh",
        "station": "42105099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 2853,
        "cleaned_rows": 2807,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2811,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2811,
              "2": 40,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 2848,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2848,
              "2": 3,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2853,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2853
            }
          },
          "pressure": {
            "valid_flag_1": 2848,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 2848,
              "9": 4,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 2853,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2853
            }
          }
        }
      },
      {
        "city": "Chandigarh",
        "station": "42105099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 2873,
        "cleaned_rows": 2850,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2854,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2854,
              "2": 19
            }
          },
          "dew_point": {
            "valid_flag_1": 2869,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2869,
              "2": 2,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2873,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2873
            }
          },
          "pressure": {
            "valid_flag_1": 2870,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2870,
              "9": 2,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 2873,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2873
            }
          }
        }
      },
      {
        "city": "Chandigarh",
        "station": "42105099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 2813,
        "cleaned_rows": 2794,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2796,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2796,
              "2": 16,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 2811,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2811,
              "9": 1,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 2812,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2812,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2810,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 2810,
              "9": 3
            }
          },
          "visibility": {
            "valid_flag_1": 2813,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2813
            }
          }
        }
      },
      {
        "city": "Chandigarh",
        "station": "42105099999",
        "year": 2024,
        "status": "downloaded",
        "raw_rows": 2714,
        "cleaned_rows": 2675,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2682,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2682,
              "2": 31,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 2706,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 2706,
              "2": 5,
              "9": 3
            }
          },
          "wind_speed": {
            "valid_flag_1": 2713,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2713,
              "5": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2706,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 2706,
              "9": 7,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 2714,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2714
            }
          }
        }
      },
      {
        "city": "Chandigarh",
        "station": "42105099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 1832,
        "cleaned_rows": 1819,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1820,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1820,
              "2": 12
            }
          },
          "dew_point": {
            "valid_flag_1": 1831,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1831,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 1832,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1832
            }
          },
          "pressure": {
            "valid_flag_1": 1830,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1830,
              "9": 1,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 1832,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1832
            }
          }
        }
      },
      {
        "city": "Lucknow",
        "station": "42369099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 19522,
        "cleaned_rows": 16578,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2716,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19278,
            "missing_sentinel": 9,
            "quality_flags": {
              "1": 19278,
              "5": 227,
              "9": 9,
              "2": 8
            }
          },
          "dew_point": {
            "valid_flag_1": 19281,
            "missing_sentinel": 13,
            "quality_flags": {
              "1": 19281,
              "5": 226,
              "9": 13,
              "6": 1,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 19494,
            "missing_sentinel": 28,
            "quality_flags": {
              "1": 19494,
              "9": 28
            }
          },
          "pressure": {
            "valid_flag_1": 2863,
            "missing_sentinel": 16659,
            "quality_flags": {
              "9": 16659,
              "1": 2863
            }
          },
          "visibility": {
            "valid_flag_1": 19511,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 19511,
              "9": 6,
              "5": 5
            }
          }
        }
      },
      {
        "city": "Lucknow",
        "station": "42369099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 19562,
        "cleaned_rows": 16718,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2705,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19419,
            "missing_sentinel": 8,
            "quality_flags": {
              "1": 19419,
              "5": 129,
              "9": 8,
              "2": 5,
              "6": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 19408,
            "missing_sentinel": 16,
            "quality_flags": {
              "1": 19408,
              "5": 130,
              "9": 16,
              "2": 8
            }
          },
          "wind_speed": {
            "valid_flag_1": 19547,
            "missing_sentinel": 14,
            "quality_flags": {
              "1": 19547,
              "9": 14,
              "2": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2853,
            "missing_sentinel": 16704,
            "quality_flags": {
              "9": 16704,
              "1": 2853,
              "2": 5
            }
          },
          "visibility": {
            "valid_flag_1": 19553,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 19553,
              "9": 6,
              "5": 3
            }
          }
        }
      },
      {
        "city": "Lucknow",
        "station": "42369099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 19552,
        "cleaned_rows": 16796,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2694,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19510,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 19510,
              "5": 30,
              "2": 9,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 19465,
            "missing_sentinel": 44,
            "quality_flags": {
              "1": 19465,
              "9": 44,
              "5": 30,
              "2": 13
            }
          },
          "wind_speed": {
            "valid_flag_1": 19527,
            "missing_sentinel": 25,
            "quality_flags": {
              "1": 19527,
              "9": 25
            }
          },
          "pressure": {
            "valid_flag_1": 2840,
            "missing_sentinel": 16709,
            "quality_flags": {
              "9": 16709,
              "1": 2840,
              "2": 3
            }
          },
          "visibility": {
            "valid_flag_1": 19540,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 19540,
              "9": 6,
              "5": 6
            }
          }
        }
      },
      {
        "city": "Lucknow",
        "station": "42369099999",
        "year": 2024,
        "status": "downloaded",
        "raw_rows": 16523,
        "cleaned_rows": 14349,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T22:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2064,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 16422,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 16422,
              "5": 90,
              "2": 6,
              "9": 5
            }
          },
          "dew_point": {
            "valid_flag_1": 16395,
            "missing_sentinel": 21,
            "quality_flags": {
              "1": 16395,
              "5": 90,
              "9": 21,
              "2": 17
            }
          },
          "wind_speed": {
            "valid_flag_1": 16512,
            "missing_sentinel": 11,
            "quality_flags": {
              "1": 16512,
              "9": 11
            }
          },
          "pressure": {
            "valid_flag_1": 2759,
            "missing_sentinel": 13764,
            "quality_flags": {
              "9": 13764,
              "1": 2759
            }
          },
          "visibility": {
            "valid_flag_1": 16514,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 16514,
              "5": 7,
              "9": 2
            }
          }
        }
      },
      {
        "city": "Lucknow",
        "station": "42369099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 11265,
        "cleaned_rows": 9701,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1522,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 11243,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 11243,
              "5": 14,
              "2": 7,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 11189,
            "missing_sentinel": 39,
            "quality_flags": {
              "1": 11189,
              "9": 39,
              "2": 23,
              "5": 14
            }
          },
          "wind_speed": {
            "valid_flag_1": 11264,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 11264,
              "5": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1817,
            "missing_sentinel": 9445,
            "quality_flags": {
              "9": 9445,
              "1": 1817,
              "2": 3
            }
          },
          "visibility": {
            "valid_flag_1": 11262,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 11262,
              "9": 3
            }
          }
        }
      },
      {
        "city": "Varanasi",
        "station": "42479099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 15585,
        "cleaned_rows": 12858,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2613,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 15465,
            "missing_sentinel": 12,
            "quality_flags": {
              "1": 15465,
              "5": 101,
              "9": 12,
              "2": 7
            }
          },
          "dew_point": {
            "valid_flag_1": 15456,
            "missing_sentinel": 21,
            "quality_flags": {
              "1": 15456,
              "5": 101,
              "9": 21,
              "2": 7
            }
          },
          "wind_speed": {
            "valid_flag_1": 15536,
            "missing_sentinel": 49,
            "quality_flags": {
              "1": 15536,
              "9": 49
            }
          },
          "pressure": {
            "valid_flag_1": 2789,
            "missing_sentinel": 12796,
            "quality_flags": {
              "9": 12796,
              "1": 2789
            }
          },
          "visibility": {
            "valid_flag_1": 15528,
            "missing_sentinel": 41,
            "quality_flags": {
              "1": 15528,
              "9": 41,
              "5": 16
            }
          }
        }
      },
      {
        "city": "Varanasi",
        "station": "42479099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 16671,
        "cleaned_rows": 13941,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T23:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2644,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 16582,
            "missing_sentinel": 10,
            "quality_flags": {
              "1": 16582,
              "5": 66,
              "2": 13,
              "9": 10
            }
          },
          "dew_point": {
            "valid_flag_1": 16586,
            "missing_sentinel": 16,
            "quality_flags": {
              "1": 16586,
              "5": 66,
              "9": 16,
              "2": 3
            }
          },
          "wind_speed": {
            "valid_flag_1": 16637,
            "missing_sentinel": 33,
            "quality_flags": {
              "1": 16637,
              "9": 33,
              "2": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2740,
            "missing_sentinel": 13929,
            "quality_flags": {
              "9": 13929,
              "1": 2740,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 16628,
            "missing_sentinel": 34,
            "quality_flags": {
              "1": 16628,
              "9": 34,
              "5": 9
            }
          }
        }
      },
      {
        "city": "Varanasi",
        "station": "42479099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 18121,
        "cleaned_rows": 15256,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2655,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 17889,
            "missing_sentinel": 14,
            "quality_flags": {
              "1": 17889,
              "5": 209,
              "9": 14,
              "2": 9
            }
          },
          "dew_point": {
            "valid_flag_1": 17899,
            "missing_sentinel": 12,
            "quality_flags": {
              "1": 17899,
              "5": 209,
              "9": 12,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 18030,
            "missing_sentinel": 90,
            "quality_flags": {
              "1": 18030,
              "9": 90,
              "5": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2767,
            "missing_sentinel": 15354,
            "quality_flags": {
              "9": 15354,
              "1": 2767
            }
          },
          "visibility": {
            "valid_flag_1": 17960,
            "missing_sentinel": 147,
            "quality_flags": {
              "1": 17960,
              "9": 147,
              "5": 14
            }
          }
        }
      },
      {
        "city": "Varanasi",
        "station": "42479099999",
        "year": 2024,
        "status": "downloaded",
        "raw_rows": 18146,
        "cleaned_rows": 15484,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2564,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 18053,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 18053,
              "5": 76,
              "2": 12,
              "9": 5
            }
          },
          "dew_point": {
            "valid_flag_1": 18045,
            "missing_sentinel": 12,
            "quality_flags": {
              "1": 18045,
              "5": 76,
              "2": 13,
              "9": 12
            }
          },
          "wind_speed": {
            "valid_flag_1": 18108,
            "missing_sentinel": 38,
            "quality_flags": {
              "1": 18108,
              "9": 38
            }
          },
          "pressure": {
            "valid_flag_1": 2753,
            "missing_sentinel": 15392,
            "quality_flags": {
              "9": 15392,
              "1": 2753,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 18101,
            "missing_sentinel": 28,
            "quality_flags": {
              "1": 18101,
              "9": 28,
              "5": 17
            }
          }
        }
      },
      {
        "city": "Varanasi",
        "station": "42479099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 10041,
        "cleaned_rows": 8683,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1321,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 10000,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 10000,
              "5": 27,
              "2": 11,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 10006,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 10006,
              "5": 27,
              "9": 6,
              "2": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 10022,
            "missing_sentinel": 19,
            "quality_flags": {
              "1": 10022,
              "9": 19
            }
          },
          "pressure": {
            "valid_flag_1": 1853,
            "missing_sentinel": 8187,
            "quality_flags": {
              "9": 8187,
              "1": 1853,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 10023,
            "missing_sentinel": 11,
            "quality_flags": {
              "1": 10023,
              "9": 11,
              "5": 7
            }
          }
        }
      },
      {
        "city": "Ludhiana",
        "station": "42099099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 1422,
        "cleaned_rows": 1407,
        "first_observation": "2021-01-01T03:00:00+00:00",
        "last_observation": "2021-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1412,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1412,
              "2": 9,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 1416,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1416,
              "2": 5,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 1422,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1422
            }
          },
          "pressure": {
            "valid_flag_1": 1418,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 1418,
              "9": 2,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 1422,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1422
            }
          }
        }
      },
      {
        "city": "Ludhiana",
        "station": "42099099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 1451,
        "cleaned_rows": 1441,
        "first_observation": "2022-01-01T03:00:00+00:00",
        "last_observation": "2022-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1442,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1442,
              "2": 8,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 1450,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1450,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 1450,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1450,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1449,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 1449,
              "9": 2
            }
          },
          "visibility": {
            "valid_flag_1": 1451,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1451
            }
          }
        }
      },
      {
        "city": "Ludhiana",
        "station": "42099099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 1413,
        "cleaned_rows": 1402,
        "first_observation": "2023-01-01T03:00:00+00:00",
        "last_observation": "2023-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1407,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1407,
              "2": 5,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 1409,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1409,
              "2": 3,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 1412,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1412,
              "2": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1413,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1413
            }
          },
          "visibility": {
            "valid_flag_1": 1413,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1413
            }
          }
        }
      },
      {
        "city": "Ludhiana",
        "station": "42099099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 1325,
        "cleaned_rows": 1311,
        "first_observation": "2024-01-01T03:00:00+00:00",
        "last_observation": "2024-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1314,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1314,
              "2": 10,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 1321,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1321,
              "2": 3,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 1325,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1325
            }
          },
          "pressure": {
            "valid_flag_1": 1321,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 1321,
              "9": 3,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 1325,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1325
            }
          }
        }
      },
      {
        "city": "Ludhiana",
        "station": "42099099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 893,
        "cleaned_rows": 889,
        "first_observation": "2025-01-01T03:00:00+00:00",
        "last_observation": "2025-08-24T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 890,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 890,
              "2": 2,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 892,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 892,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 893,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 893
            }
          },
          "pressure": {
            "valid_flag_1": 892,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 892,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 893,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 893
            }
          }
        }
      },
      {
        "city": "Patiala",
        "station": "42101099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 2834,
        "cleaned_rows": 2807,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2810,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2810,
              "2": 23,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 2832,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2832,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2833,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2833,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2832,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2832,
              "2": 1,
              "9": 1
            }
          },
          "visibility": {
            "valid_flag_1": 2834,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2834
            }
          }
        }
      },
      {
        "city": "Patiala",
        "station": "42101099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 2865,
        "cleaned_rows": 2843,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2850,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2850,
              "2": 15
            }
          },
          "dew_point": {
            "valid_flag_1": 2858,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 2858,
              "9": 5,
              "2": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2865,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2865
            }
          },
          "pressure": {
            "valid_flag_1": 2865,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2865
            }
          },
          "visibility": {
            "valid_flag_1": 2865,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2865
            }
          }
        }
      },
      {
        "city": "Patiala",
        "station": "42101099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 2827,
        "cleaned_rows": 2821,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2822,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2822,
              "2": 5
            }
          },
          "dew_point": {
            "valid_flag_1": 2826,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2826,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 2827,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2827
            }
          },
          "pressure": {
            "valid_flag_1": 2823,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 2823,
              "9": 3,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 2827,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2827
            }
          }
        }
      },
      {
        "city": "Patiala",
        "station": "42101099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 2755,
        "cleaned_rows": 2739,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2739,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 2739,
              "2": 12,
              "9": 4
            }
          },
          "dew_point": {
            "valid_flag_1": 2755,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2755
            }
          },
          "wind_speed": {
            "valid_flag_1": 2755,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2755
            }
          },
          "pressure": {
            "valid_flag_1": 2753,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2753,
              "9": 2
            }
          },
          "visibility": {
            "valid_flag_1": 2755,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2755
            }
          }
        }
      },
      {
        "city": "Patiala",
        "station": "42101099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 1867,
        "cleaned_rows": 1861,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T18:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1861,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1861,
              "2": 5,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 1867,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1867
            }
          },
          "wind_speed": {
            "valid_flag_1": 1866,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1866,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1867,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1867
            }
          },
          "visibility": {
            "valid_flag_1": 1867,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1867
            }
          }
        }
      },
      {
        "city": "Ambala",
        "station": "42103099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 2846,
        "cleaned_rows": 2834,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2835,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 2835,
              "2": 8,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 2845,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2845,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 2844,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2844,
              "9": 2
            }
          },
          "pressure": {
            "valid_flag_1": 2834,
            "missing_sentinel": 8,
            "quality_flags": {
              "1": 2834,
              "9": 8,
              "2": 4
            }
          },
          "visibility": {
            "valid_flag_1": 2846,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2846
            }
          }
        }
      },
      {
        "city": "Ambala",
        "station": "42103099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 2879,
        "cleaned_rows": 2876,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2878,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2878,
              "2": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 2877,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2877,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2879,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2879
            }
          },
          "pressure": {
            "valid_flag_1": 2874,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 2874,
              "9": 4,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 2879,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2879
            }
          }
        }
      },
      {
        "city": "Ambala",
        "station": "42103099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 2859,
        "cleaned_rows": 2855,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T18:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2857,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2857,
              "2": 1,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 2857,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2857,
              "2": 1,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 2859,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2859
            }
          },
          "pressure": {
            "valid_flag_1": 2845,
            "missing_sentinel": 13,
            "quality_flags": {
              "1": 2845,
              "9": 13,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 2859,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2859
            }
          }
        }
      },
      {
        "city": "Ambala",
        "station": "42103099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 2724,
        "cleaned_rows": 2712,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2716,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 2716,
              "2": 5,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 2720,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2720,
              "9": 2,
              "2": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2722,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2722,
              "9": 2
            }
          },
          "pressure": {
            "valid_flag_1": 2712,
            "missing_sentinel": 10,
            "quality_flags": {
              "1": 2712,
              "9": 10,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 2724,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2724
            }
          }
        }
      },
      {
        "city": "Ambala",
        "station": "42103099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 1854,
        "cleaned_rows": 1842,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1845,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 1845,
              "2": 6,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 1849,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 1849,
              "9": 4,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 1853,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1853,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1847,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 1847,
              "9": 5,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 1854,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1854
            }
          }
        }
      },
      {
        "city": "Hisar",
        "station": "42131099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 2859,
        "cleaned_rows": 2779,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2788,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2788,
              "2": 69,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 2849,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 2849,
              "9": 5,
              "2": 5
            }
          },
          "wind_speed": {
            "valid_flag_1": 2858,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2858,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2848,
            "missing_sentinel": 11,
            "quality_flags": {
              "1": 2848,
              "9": 11
            }
          },
          "visibility": {
            "valid_flag_1": 2859,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2859
            }
          }
        }
      },
      {
        "city": "Hisar",
        "station": "42131099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 2822,
        "cleaned_rows": 2760,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2764,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2764,
              "2": 57,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 2818,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2818,
              "2": 3,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 2822,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2822
            }
          },
          "pressure": {
            "valid_flag_1": 2807,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 2807,
              "2": 8,
              "9": 7
            }
          },
          "visibility": {
            "valid_flag_1": 2822,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2822
            }
          }
        }
      },
      {
        "city": "Hisar",
        "station": "42131099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 2791,
        "cleaned_rows": 2739,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2742,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 2742,
              "2": 45,
              "9": 4
            }
          },
          "dew_point": {
            "valid_flag_1": 2788,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2788,
              "9": 2,
              "2": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 2789,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2789,
              "9": 2
            }
          },
          "pressure": {
            "valid_flag_1": 2775,
            "missing_sentinel": 12,
            "quality_flags": {
              "1": 2775,
              "9": 12,
              "2": 4
            }
          },
          "visibility": {
            "valid_flag_1": 2791,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2791
            }
          }
        }
      },
      {
        "city": "Hisar",
        "station": "42131099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 2703,
        "cleaned_rows": 2655,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 2658,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2658,
              "2": 44,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 2699,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 2699,
              "2": 2,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2702,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2702,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2698,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 2698,
              "9": 5
            }
          },
          "visibility": {
            "valid_flag_1": 2703,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2703
            }
          }
        }
      },
      {
        "city": "Hisar",
        "station": "42131099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 1809,
        "cleaned_rows": 1764,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1767,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 1767,
              "2": 40,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 1805,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1805,
              "2": 3,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 1808,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1808,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1798,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 1798,
              "9": 7,
              "2": 4
            }
          },
          "visibility": {
            "valid_flag_1": 1809,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1809
            }
          }
        }
      },
      {
        "city": "Agra",
        "station": "42260099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 482,
        "cleaned_rows": 468,
        "first_observation": "2021-01-05T00:00:00+00:00",
        "last_observation": "2021-11-17T18:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 474,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 474,
              "5": 8
            }
          },
          "dew_point": {
            "valid_flag_1": 468,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 468,
              "9": 6,
              "5": 5,
              "2": 3
            }
          },
          "wind_speed": {
            "valid_flag_1": 479,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 479,
              "9": 3
            }
          },
          "pressure": {
            "valid_flag_1": 34,
            "missing_sentinel": 448,
            "quality_flags": {
              "9": 448,
              "1": 34
            }
          },
          "visibility": {
            "valid_flag_1": 479,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 479,
              "5": 3
            }
          }
        }
      },
      {
        "city": "Agra",
        "station": "42260099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 156,
        "cleaned_rows": 151,
        "first_observation": "2022-06-20T21:30:00+00:00",
        "last_observation": "2022-12-24T06:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 151,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 151,
              "5": 5
            }
          },
          "dew_point": {
            "valid_flag_1": 151,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 151,
              "5": 5
            }
          },
          "wind_speed": {
            "valid_flag_1": 156,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 156
            }
          },
          "pressure": {
            "valid_flag_1": 0,
            "missing_sentinel": 156,
            "quality_flags": {
              "9": 156
            }
          },
          "visibility": {
            "valid_flag_1": 156,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 156
            }
          }
        }
      },
      {
        "city": "Agra",
        "station": "42260099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 565,
        "cleaned_rows": 499,
        "first_observation": "2023-01-02T18:00:00+00:00",
        "last_observation": "2023-12-31T12:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 500,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 500,
              "5": 63,
              "2": 1,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 500,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 500,
              "5": 63,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 565,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 565
            }
          },
          "pressure": {
            "valid_flag_1": 0,
            "missing_sentinel": 565,
            "quality_flags": {
              "9": 565
            }
          },
          "visibility": {
            "valid_flag_1": 565,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 565
            }
          }
        }
      },
      {
        "city": "Agra",
        "station": "42260099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 2156,
        "cleaned_rows": 1810,
        "first_observation": "2024-01-01T01:00:00+00:00",
        "last_observation": "2024-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 14,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1827,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1827,
              "5": 322,
              "2": 6,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 1830,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 1830,
              "5": 322,
              "9": 2,
              "2": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 2156,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 2156
            }
          },
          "pressure": {
            "valid_flag_1": 535,
            "missing_sentinel": 1621,
            "quality_flags": {
              "9": 1621,
              "1": 535
            }
          },
          "visibility": {
            "valid_flag_1": 2155,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 2155,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Agra",
        "station": "42260099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 290,
        "cleaned_rows": 288,
        "first_observation": "2025-01-01T18:00:00+00:00",
        "last_observation": "2025-08-24T18:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 289,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 289,
              "2": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 290,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 290
            }
          },
          "wind_speed": {
            "valid_flag_1": 290,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 290
            }
          },
          "pressure": {
            "valid_flag_1": 274,
            "missing_sentinel": 16,
            "quality_flags": {
              "1": 274,
              "9": 16
            }
          },
          "visibility": {
            "valid_flag_1": 290,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 290
            }
          }
        }
      },
      {
        "city": "Kanpur",
        "station": "42367099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 698,
        "cleaned_rows": 697,
        "first_observation": "2021-01-01T03:00:00+00:00",
        "last_observation": "2021-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 697,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 697,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 698,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 698
            }
          },
          "wind_speed": {
            "valid_flag_1": 698,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 698
            }
          },
          "pressure": {
            "valid_flag_1": 697,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 697,
              "9": 1
            }
          },
          "visibility": {
            "valid_flag_1": 698,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 698
            }
          }
        }
      },
      {
        "city": "Kanpur",
        "station": "42367099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 443,
        "cleaned_rows": 442,
        "first_observation": "2022-01-01T03:00:00+00:00",
        "last_observation": "2022-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 442,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 442,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 443,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 443
            }
          },
          "wind_speed": {
            "valid_flag_1": 443,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 443
            }
          },
          "pressure": {
            "valid_flag_1": 443,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 443
            }
          },
          "visibility": {
            "valid_flag_1": 443,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 443
            }
          }
        }
      },
      {
        "city": "Kanpur",
        "station": "42367099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 674,
        "cleaned_rows": 669,
        "first_observation": "2023-01-01T03:00:00+00:00",
        "last_observation": "2023-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 670,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 670,
              "9": 4
            }
          },
          "dew_point": {
            "valid_flag_1": 673,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 673,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 673,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 673,
              "2": 1
            }
          },
          "pressure": {
            "valid_flag_1": 674,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 674
            }
          },
          "visibility": {
            "valid_flag_1": 674,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 674
            }
          }
        }
      },
      {
        "city": "Kanpur",
        "station": "42367099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 609,
        "cleaned_rows": 608,
        "first_observation": "2024-01-01T03:00:00+00:00",
        "last_observation": "2024-12-31T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 608,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 608,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 609,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 609
            }
          },
          "wind_speed": {
            "valid_flag_1": 609,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 609
            }
          },
          "pressure": {
            "valid_flag_1": 609,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 609
            }
          },
          "visibility": {
            "valid_flag_1": 609,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 609
            }
          }
        }
      },
      {
        "city": "Kanpur",
        "station": "42367099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 376,
        "cleaned_rows": 374,
        "first_observation": "2025-01-01T12:00:00+00:00",
        "last_observation": "2025-08-24T12:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 376,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 376
            }
          },
          "dew_point": {
            "valid_flag_1": 375,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 375,
              "9": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 375,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 375,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 376,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 376
            }
          },
          "visibility": {
            "valid_flag_1": 376,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 376
            }
          }
        }
      },
      {
        "city": "Gorakhpur",
        "station": "42379099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 3282,
        "cleaned_rows": 3245,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 0,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 3263,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 3263,
              "2": 9,
              "5": 8,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 3256,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 3256,
              "2": 14,
              "5": 8,
              "9": 4
            }
          },
          "wind_speed": {
            "valid_flag_1": 3279,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 3279,
              "9": 3
            }
          },
          "pressure": {
            "valid_flag_1": 2831,
            "missing_sentinel": 449,
            "quality_flags": {
              "1": 2831,
              "9": 449,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 3280,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 3280,
              "5": 2
            }
          }
        }
      },
      {
        "city": "Gorakhpur",
        "station": "42379099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 3029,
        "cleaned_rows": 2990,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 24,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 3025,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 3025,
              "9": 2,
              "2": 1,
              "5": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 3017,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 3017,
              "2": 8,
              "9": 3,
              "5": 1
            }
          },
          "wind_speed": {
            "valid_flag_1": 3027,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 3027,
              "9": 2
            }
          },
          "pressure": {
            "valid_flag_1": 2873,
            "missing_sentinel": 153,
            "quality_flags": {
              "1": 2873,
              "9": 153,
              "2": 3
            }
          },
          "visibility": {
            "valid_flag_1": 3029,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 3029
            }
          }
        }
      },
      {
        "city": "Gorakhpur",
        "station": "42379099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 3414,
        "cleaned_rows": 3221,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 142,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 3355,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 3355,
              "5": 58,
              "2": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 3347,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 3347,
              "5": 58,
              "2": 5,
              "9": 4
            }
          },
          "wind_speed": {
            "valid_flag_1": 3413,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 3413,
              "5": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2819,
            "missing_sentinel": 595,
            "quality_flags": {
              "1": 2819,
              "9": 595
            }
          },
          "visibility": {
            "valid_flag_1": 3414,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 3414
            }
          }
        }
      },
      {
        "city": "Gorakhpur",
        "station": "42379099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 4776,
        "cleaned_rows": 4115,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 391,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 4445,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 4445,
              "5": 327,
              "9": 2,
              "2": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 4430,
            "missing_sentinel": 10,
            "quality_flags": {
              "1": 4430,
              "5": 327,
              "9": 10,
              "2": 9
            }
          },
          "wind_speed": {
            "valid_flag_1": 4776,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 4776
            }
          },
          "pressure": {
            "valid_flag_1": 2756,
            "missing_sentinel": 2019,
            "quality_flags": {
              "1": 2756,
              "9": 2019,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 4776,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 4776
            }
          }
        }
      },
      {
        "city": "Gorakhpur",
        "station": "42379099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 1883,
        "cleaned_rows": 1879,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 1881,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 1881,
              "2": 1,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 1883,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1883
            }
          },
          "wind_speed": {
            "valid_flag_1": 1883,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1883
            }
          },
          "pressure": {
            "valid_flag_1": 1857,
            "missing_sentinel": 23,
            "quality_flags": {
              "1": 1857,
              "9": 23,
              "2": 3
            }
          },
          "visibility": {
            "valid_flag_1": 1883,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 1883
            }
          }
        }
      },
      {
        "city": "Patna",
        "station": "42492099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 20148,
        "cleaned_rows": 17162,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2852,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 20085,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 20085,
              "5": 35,
              "2": 27,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 19936,
            "missing_sentinel": 86,
            "quality_flags": {
              "1": 19936,
              "2": 91,
              "9": 86,
              "5": 35
            }
          },
          "wind_speed": {
            "valid_flag_1": 20124,
            "missing_sentinel": 24,
            "quality_flags": {
              "1": 20124,
              "9": 24
            }
          },
          "pressure": {
            "valid_flag_1": 2864,
            "missing_sentinel": 17272,
            "quality_flags": {
              "9": 17272,
              "1": 2864,
              "2": 12
            }
          },
          "visibility": {
            "valid_flag_1": 20146,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 20146,
              "9": 2
            }
          }
        }
      },
      {
        "city": "Patna",
        "station": "42492099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 20271,
        "cleaned_rows": 17334,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2873,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 20219,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 20219,
              "5": 45,
              "2": 4,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 20200,
            "missing_sentinel": 18,
            "quality_flags": {
              "1": 20200,
              "5": 45,
              "9": 18,
              "2": 8
            }
          },
          "wind_speed": {
            "valid_flag_1": 20253,
            "missing_sentinel": 13,
            "quality_flags": {
              "1": 20253,
              "9": 13,
              "5": 3,
              "2": 2
            }
          },
          "pressure": {
            "valid_flag_1": 2876,
            "missing_sentinel": 17393,
            "quality_flags": {
              "9": 17393,
              "1": 2876,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 20259,
            "missing_sentinel": 11,
            "quality_flags": {
              "1": 20259,
              "9": 11,
              "5": 1
            }
          }
        }
      },
      {
        "city": "Patna",
        "station": "42492099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 20065,
        "cleaned_rows": 17173,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2819,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 20001,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 20001,
              "5": 42,
              "2": 19,
              "9": 3
            }
          },
          "dew_point": {
            "valid_flag_1": 19996,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 19996,
              "5": 42,
              "2": 22,
              "9": 5
            }
          },
          "wind_speed": {
            "valid_flag_1": 20045,
            "missing_sentinel": 20,
            "quality_flags": {
              "1": 20045,
              "9": 20
            }
          },
          "pressure": {
            "valid_flag_1": 2858,
            "missing_sentinel": 17202,
            "quality_flags": {
              "9": 17202,
              "1": 2858,
              "2": 5
            }
          },
          "visibility": {
            "valid_flag_1": 20051,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 20051,
              "5": 8,
              "9": 6
            }
          }
        }
      },
      {
        "city": "Patna",
        "station": "42492099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 19329,
        "cleaned_rows": 16582,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2696,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 19273,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 19273,
              "5": 46,
              "2": 6,
              "9": 4
            }
          },
          "dew_point": {
            "valid_flag_1": 19265,
            "missing_sentinel": 10,
            "quality_flags": {
              "1": 19265,
              "5": 46,
              "9": 10,
              "2": 8
            }
          },
          "wind_speed": {
            "valid_flag_1": 19327,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 19327,
              "9": 2
            }
          },
          "pressure": {
            "valid_flag_1": 2760,
            "missing_sentinel": 16569,
            "quality_flags": {
              "9": 16569,
              "1": 2760
            }
          },
          "visibility": {
            "valid_flag_1": 19323,
            "missing_sentinel": 5,
            "quality_flags": {
              "1": 19323,
              "9": 5,
              "5": 1
            }
          }
        }
      },
      {
        "city": "Patna",
        "station": "42492099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 12457,
        "cleaned_rows": 10667,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1731,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 12392,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 12392,
              "5": 58,
              "9": 6,
              "2": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 12370,
            "missing_sentinel": 17,
            "quality_flags": {
              "1": 12370,
              "5": 58,
              "9": 17,
              "2": 12
            }
          },
          "wind_speed": {
            "valid_flag_1": 12456,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 12456,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1841,
            "missing_sentinel": 10616,
            "quality_flags": {
              "9": 10616,
              "1": 1841
            }
          },
          "visibility": {
            "valid_flag_1": 12456,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 12456,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Gaya",
        "station": "42591099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 11450,
        "cleaned_rows": 10835,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T23:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 568,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 11422,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 11422,
              "5": 20,
              "2": 8
            }
          },
          "dew_point": {
            "valid_flag_1": 11412,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 11412,
              "5": 19,
              "2": 17,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 11443,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 11443,
              "9": 7
            }
          },
          "pressure": {
            "valid_flag_1": 578,
            "missing_sentinel": 10872,
            "quality_flags": {
              "9": 10872,
              "1": 578
            }
          },
          "visibility": {
            "valid_flag_1": 11447,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 11447,
              "9": 3
            }
          }
        }
      },
      {
        "city": "Gaya",
        "station": "42591099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 14132,
        "cleaned_rows": 11206,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T23:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2876,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 14086,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 14086,
              "5": 25,
              "2": 20,
              "9": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 14087,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 14087,
              "5": 25,
              "2": 16,
              "9": 4
            }
          },
          "wind_speed": {
            "valid_flag_1": 14124,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 14124,
              "9": 7,
              "5": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2900,
            "missing_sentinel": 11232,
            "quality_flags": {
              "9": 11232,
              "1": 2900
            }
          },
          "visibility": {
            "valid_flag_1": 14131,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 14131,
              "5": 1
            }
          }
        }
      },
      {
        "city": "Gaya",
        "station": "42591099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 13712,
        "cleaned_rows": 10866,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2811,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 13674,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 13674,
              "5": 28,
              "2": 10
            }
          },
          "dew_point": {
            "valid_flag_1": 13682,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 13682,
              "5": 28,
              "9": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 13703,
            "missing_sentinel": 9,
            "quality_flags": {
              "1": 13703,
              "9": 9
            }
          },
          "pressure": {
            "valid_flag_1": 2849,
            "missing_sentinel": 10862,
            "quality_flags": {
              "9": 10862,
              "1": 2849,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 13709,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 13709,
              "5": 2,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Gaya",
        "station": "42591099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 10571,
        "cleaned_rows": 8619,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T12:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1908,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 10545,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 10545,
              "5": 17,
              "2": 7,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 10538,
            "missing_sentinel": 4,
            "quality_flags": {
              "1": 10538,
              "5": 17,
              "2": 12,
              "9": 4
            }
          },
          "wind_speed": {
            "valid_flag_1": 10560,
            "missing_sentinel": 11,
            "quality_flags": {
              "1": 10560,
              "9": 11
            }
          },
          "pressure": {
            "valid_flag_1": 1959,
            "missing_sentinel": 8612,
            "quality_flags": {
              "9": 8612,
              "1": 1959
            }
          },
          "visibility": {
            "valid_flag_1": 10564,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 10564,
              "5": 7
            }
          }
        }
      },
      {
        "city": "Gaya",
        "station": "42591099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 8119,
        "cleaned_rows": 6531,
        "first_observation": "2025-01-01T04:30:00+00:00",
        "last_observation": "2025-08-24T21:00:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1566,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 8108,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 8108,
              "2": 5,
              "5": 4,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 8083,
            "missing_sentinel": 19,
            "quality_flags": {
              "1": 8083,
              "9": 19,
              "2": 13,
              "5": 4
            }
          },
          "wind_speed": {
            "valid_flag_1": 8117,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 8117,
              "9": 2
            }
          },
          "pressure": {
            "valid_flag_1": 1652,
            "missing_sentinel": 6467,
            "quality_flags": {
              "9": 6467,
              "1": 1652
            }
          },
          "visibility": {
            "valid_flag_1": 8118,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 8118,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Guwahati",
        "station": "42410099999",
        "year": 2021,
        "status": "downloaded",
        "raw_rows": 18281,
        "cleaned_rows": 15726,
        "first_observation": "2021-01-01T00:00:00+00:00",
        "last_observation": "2021-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2519,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 18256,
            "missing_sentinel": 11,
            "quality_flags": {
              "1": 18256,
              "9": 11,
              "2": 9,
              "5": 5
            }
          },
          "dew_point": {
            "valid_flag_1": 18248,
            "missing_sentinel": 10,
            "quality_flags": {
              "1": 18248,
              "2": 18,
              "9": 10,
              "5": 5
            }
          },
          "wind_speed": {
            "valid_flag_1": 18268,
            "missing_sentinel": 12,
            "quality_flags": {
              "1": 18268,
              "9": 12,
              "2": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2835,
            "missing_sentinel": 15446,
            "quality_flags": {
              "9": 15446,
              "1": 2835
            }
          },
          "visibility": {
            "valid_flag_1": 18280,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 18280,
              "9": 1
            }
          }
        }
      },
      {
        "city": "Guwahati",
        "station": "42410099999",
        "year": 2022,
        "status": "downloaded",
        "raw_rows": 18980,
        "cleaned_rows": 16322,
        "first_observation": "2022-01-01T00:00:00+00:00",
        "last_observation": "2022-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2621,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 18969,
            "missing_sentinel": 2,
            "quality_flags": {
              "1": 18969,
              "5": 5,
              "2": 4,
              "9": 2
            }
          },
          "dew_point": {
            "valid_flag_1": 18966,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 18966,
              "9": 7,
              "5": 5,
              "2": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 18955,
            "missing_sentinel": 25,
            "quality_flags": {
              "1": 18955,
              "9": 25
            }
          },
          "pressure": {
            "valid_flag_1": 2862,
            "missing_sentinel": 16117,
            "quality_flags": {
              "9": 16117,
              "1": 2862,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 18980,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 18980
            }
          }
        }
      },
      {
        "city": "Guwahati",
        "station": "42410099999",
        "year": 2023,
        "status": "downloaded",
        "raw_rows": 18406,
        "cleaned_rows": 15845,
        "first_observation": "2023-01-01T00:00:00+00:00",
        "last_observation": "2023-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2510,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 18358,
            "missing_sentinel": 6,
            "quality_flags": {
              "1": 18358,
              "2": 32,
              "5": 10,
              "9": 6
            }
          },
          "dew_point": {
            "valid_flag_1": 18333,
            "missing_sentinel": 26,
            "quality_flags": {
              "1": 18333,
              "2": 37,
              "9": 26,
              "5": 10
            }
          },
          "wind_speed": {
            "valid_flag_1": 18389,
            "missing_sentinel": 16,
            "quality_flags": {
              "1": 18389,
              "9": 16,
              "2": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2835,
            "missing_sentinel": 15569,
            "quality_flags": {
              "9": 15569,
              "1": 2835,
              "2": 2
            }
          },
          "visibility": {
            "valid_flag_1": 18406,
            "missing_sentinel": 0,
            "quality_flags": {
              "1": 18406
            }
          }
        }
      },
      {
        "city": "Guwahati",
        "station": "42410099999",
        "year": 2024,
        "status": "existing",
        "raw_rows": 18494,
        "cleaned_rows": 15943,
        "first_observation": "2024-01-01T00:00:00+00:00",
        "last_observation": "2024-12-31T23:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 2529,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 18473,
            "missing_sentinel": 7,
            "quality_flags": {
              "1": 18473,
              "5": 8,
              "9": 7,
              "2": 6
            }
          },
          "dew_point": {
            "valid_flag_1": 18467,
            "missing_sentinel": 16,
            "quality_flags": {
              "1": 18467,
              "9": 16,
              "5": 8,
              "2": 3
            }
          },
          "wind_speed": {
            "valid_flag_1": 18488,
            "missing_sentinel": 3,
            "quality_flags": {
              "1": 18488,
              "9": 3,
              "2": 2,
              "5": 1
            }
          },
          "pressure": {
            "valid_flag_1": 2759,
            "missing_sentinel": 15731,
            "quality_flags": {
              "9": 15731,
              "1": 2759,
              "2": 4
            }
          },
          "visibility": {
            "valid_flag_1": 18486,
            "missing_sentinel": 8,
            "quality_flags": {
              "1": 18486,
              "9": 8
            }
          }
        }
      },
      {
        "city": "Guwahati",
        "station": "42410099999",
        "year": 2025,
        "status": "downloaded",
        "raw_rows": 12499,
        "cleaned_rows": 10736,
        "first_observation": "2025-01-01T00:00:00+00:00",
        "last_observation": "2025-08-24T21:30:00+00:00",
        "missing_columns": [],
        "invalid_timestamps": 0,
        "duplicate_timestamps": 1744,
        "error": null,
        "field_availability": {
          "temperature": {
            "valid_flag_1": 12480,
            "missing_sentinel": 9,
            "quality_flags": {
              "1": 12480,
              "9": 9,
              "2": 7,
              "5": 2,
              "6": 1
            }
          },
          "dew_point": {
            "valid_flag_1": 12484,
            "missing_sentinel": 10,
            "quality_flags": {
              "1": 12484,
              "9": 10,
              "5": 3,
              "2": 2
            }
          },
          "wind_speed": {
            "valid_flag_1": 12498,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 12498,
              "9": 1
            }
          },
          "pressure": {
            "valid_flag_1": 1853,
            "missing_sentinel": 10645,
            "quality_flags": {
              "9": 10645,
              "1": 1853,
              "2": 1
            }
          },
          "visibility": {
            "valid_flag_1": 12498,
            "missing_sentinel": 1,
            "quality_flags": {
              "1": 12498,
              "9": 1
            }
          }
        }
      }
    ],
    "quality_flags": [
      {
        "field": "dew_point",
        "quality_flag": "1",
        "count": 659417
      },
      {
        "field": "dew_point",
        "quality_flag": "2",
        "count": 781
      },
      {
        "field": "dew_point",
        "quality_flag": "5",
        "count": 2237
      },
      {
        "field": "dew_point",
        "quality_flag": "6",
        "count": 1
      },
      {
        "field": "dew_point",
        "quality_flag": "9",
        "count": 1114
      },
      {
        "field": "pressure",
        "quality_flag": "1",
        "count": 164074
      },
      {
        "field": "pressure",
        "quality_flag": "2",
        "count": 124
      },
      {
        "field": "pressure",
        "quality_flag": "9",
        "count": 499352
      },
      {
        "field": "temperature",
        "quality_flag": "1",
        "count": 660201
      },
      {
        "field": "temperature",
        "quality_flag": "2",
        "count": 880
      },
      {
        "field": "temperature",
        "quality_flag": "5",
        "count": 2240
      },
      {
        "field": "temperature",
        "quality_flag": "6",
        "count": 2
      },
      {
        "field": "temperature",
        "quality_flag": "9",
        "count": 227
      },
      {
        "field": "visibility",
        "quality_flag": "1",
        "count": 663092
      },
      {
        "field": "visibility",
        "quality_flag": "5",
        "count": 130
      },
      {
        "field": "visibility",
        "quality_flag": "9",
        "count": 328
      },
      {
        "field": "wind_speed",
        "quality_flag": "1",
        "count": 662955
      },
      {
        "field": "wind_speed",
        "quality_flag": "2",
        "count": 19
      },
      {
        "field": "wind_speed",
        "quality_flag": "5",
        "count": 10
      },
      {
        "field": "wind_speed",
        "quality_flag": "9",
        "count": 566
      }
    ]
  },
  "inferenceCoverage": {
    "minLat": 24.744,
    "maxLat": 31.71,
    "minLon": 74.797,
    "maxLon": 91.586,
    "validatedForForecasts": false,
    "validatedForRoadConditions": false,
    "description": "Geographic envelope of the 15 historical research stations; not evidence of uniform or city-wide spatial validation."
  },
  "features": [
    "latitude",
    "longitude",
    "temperature_c",
    "dew_point_c",
    "wind_speed_ms",
    "relative_humidity",
    "dew_point_depression",
    "hour_sin",
    "hour_cos",
    "month_sin",
    "month_cos"
  ],
  "model": {
    "experimentId": "winter_expansion_15_cities",
    "selectedRegressor": "hist_gradient_boosting",
    "classificationThreshold": 0.1,
    "validationSamples": 121987,
    "classifierValidationMetrics": {
      "threshold": 0.1,
      "precision": 0.5170588235294118,
      "recall": 0.8204410220511026,
      "f1": 0.6343421586757476,
      "roc_auc": 0.9672391677088967,
      "average_precision": 0.7141992526873492,
      "brier_score": 0.0338728556714006,
      "training_seconds": 2.55
    },
    "classifierTestMetrics": [
      {
        "model": "expanded_15",
        "scope": "all_15",
        "season": "all_2025",
        "samples": 78867,
        "positive_cases": 3178,
        "mae": 616.6702896442258,
        "rmse": 787.4141567124467,
        "r2": 0.6541659518055282,
        "low_visibility_mae": 680.9038682522659,
        "precision": 0.5242557883131201,
        "recall": 0.8977344241661422,
        "f1": 0.6619489559164733,
        "roc_auc": 0.9865900544576349,
        "average_precision": 0.7622468466032022,
        "brier_score": 0.017126511433281838,
        "true_positives": 2853,
        "true_negatives": 73100,
        "false_positives": 2589,
        "false_negatives": 325
      },
      {
        "model": "expanded_15",
        "scope": "all_15",
        "season": "jan_feb",
        "samples": 19103,
        "positive_cases": 3122,
        "mae": 626.5180573627074,
        "rmse": 807.8539743862448,
        "r2": 0.6954804633743407,
        "low_visibility_mae": 661.5534977770791,
        "precision": 0.5357614644272505,
        "recall": 0.9093529788597053,
        "f1": 0.6742667141669636,
        "roc_auc": 0.9495766132596359,
        "average_precision": 0.7938240379402643,
        "brier_score": 0.06695432735733561,
        "true_positives": 2839,
        "true_negatives": 13521,
        "false_positives": 2460,
        "false_negatives": 283
      },
      {
        "model": "expanded_15",
        "scope": "original_5",
        "season": "all_2025",
        "samples": 42036,
        "positive_cases": 2260,
        "mae": 660.8495130120516,
        "rmse": 833.3835920926324,
        "r2": 0.6378973802108178,
        "low_visibility_mae": 668.8706238615431,
        "precision": 0.5527148128624143,
        "recall": 0.9278761061946903,
        "f1": 0.6927651139742319,
        "roc_auc": 0.9869159049526908,
        "average_precision": 0.7907639341185945,
        "brier_score": 0.020945096618580735,
        "true_positives": 2097,
        "true_negatives": 38079,
        "false_positives": 1697,
        "false_negatives": 163
      },
      {
        "model": "expanded_15",
        "scope": "original_5",
        "season": "jan_feb",
        "samples": 10057,
        "positive_cases": 2217,
        "mae": 693.1430803135825,
        "rmse": 883.7833628217356,
        "r2": 0.6880915779219485,
        "low_visibility_mae": 650.6990430752517,
        "precision": 0.5633955123006218,
        "recall": 0.9400090211998195,
        "f1": 0.7045300878972278,
        "roc_auc": 0.9455686520210249,
        "average_precision": 0.8244834780407923,
        "brier_score": 0.08218797469518131,
        "true_positives": 2084,
        "true_negatives": 6225,
        "false_positives": 1615,
        "false_negatives": 133
      },
      {
        "model": "expanded_15",
        "scope": "additional_10",
        "season": "all_2025",
        "samples": 36831,
        "positive_cases": 918,
        "mae": 566.2476067550854,
        "rmse": 731.4263176724706,
        "r2": 0.6540242970610406,
        "low_visibility_mae": 710.5281954015402,
        "precision": 0.4587378640776699,
        "recall": 0.8235294117647058,
        "f1": 0.5892439594699922,
        "roc_auc": 0.9837366591630573,
        "average_precision": 0.6853298864785519,
        "brier_score": 0.012768279323123985,
        "true_positives": 756,
        "true_negatives": 35021,
        "false_positives": 892,
        "false_negatives": 162
      },
      {
        "model": "expanded_15",
        "scope": "additional_10",
        "season": "jan_feb",
        "samples": 9046,
        "positive_cases": 905,
        "mae": 552.4468816146472,
        "rmse": 714.0222497939492,
        "r2": 0.7072543644647082,
        "low_visibility_mae": 688.1439133284066,
        "precision": 0.471875,
        "recall": 0.8342541436464088,
        "f1": 0.6027944111776448,
        "roc_auc": 0.9461168860165549,
        "average_precision": 0.7097203184528682,
        "brier_score": 0.05001813552926636,
        "true_positives": 755,
        "true_negatives": 7296,
        "false_positives": 845,
        "false_negatives": 150
      }
    ]
  },
  "threshold": 0.1,
  "trainingYears": [
    2021,
    2022,
    2023
  ],
  "validationYear": 2024,
  "testYear": 2025
} as const;
