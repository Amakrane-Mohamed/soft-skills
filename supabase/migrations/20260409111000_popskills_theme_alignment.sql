update public.assessment_questions
set
  theme_index = 4,
  text_fr = 'Comment décririez-vous votre capacité d''analyse face à un problème complexe ? *',
  question_type = 'single_choice'
where id = 'ps_4';

update public.assessment_questions
set
  theme_index = 3,
  text_fr = 'Décrivez une situation professionnelle ou personnelle dans laquelle vous avez dû faire face à un défi important. *',
  question_type = 'textarea'
where id = 'ps_3';
