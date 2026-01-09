-- Allow admins to update and delete registrants
CREATE POLICY "Admins can update registrants"
ON public.registrants
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete registrants"
ON public.registrants
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));